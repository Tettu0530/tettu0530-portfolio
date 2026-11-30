import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
	contacts,
	getPortfolio,
	site,
	stacks,
	type LocalizedProject,
} from "../data/portfolio.ts";
import { defaultLocale, isLocale, localePath, locales, type Locale } from "../i18n/config.ts";

export const MCP_SERVER_INFO = {
	name: "tettu0530-portfolio",
	version: "1.0.0",
	endpoint: `${site.url}/api/mcp`,
} as const;

const localeSchema = z.enum(locales).default(defaultLocale);

const projectKindSchema = z.enum(["oss", "personal"]);

const stackCategorySchema = z.enum(["language", "framework", "infra", "data", "design"]);

const readOnlyAnnotations = {
	readOnlyHint: true,
	destructiveHint: false,
	idempotentHint: true,
	openWorldHint: false,
} as const;

function resolveLocale(value: string | undefined): Locale {
	return value && isLocale(value) ? value : defaultLocale;
}

function serializeProject(project: LocalizedProject) {
	return {
		id: project.id,
		title: project.title,
		kind: project.kind,
		summary: project.summary,
		description: project.description,
		tech: project.tech,
		url: project.url,
		role: project.role ?? null,
		status: project.status ?? null,
		license: project.license ?? null,
		imageUrl: `${site.url}${project.image.src}`,
		demo: project.demo
			? {
					url: `${site.url}${project.demo.href}`,
					trackTitle: project.demo.trackTitle,
				}
			: null,
	};
}

function buildProfilePayload(locale: Locale) {
	const { profile } = getPortfolio(locale);
	return {
		locale,
		siteUrl: `${site.url}${localePath(locale)}`,
		handle: profile.handle,
		reading: profile.reading,
		title: profile.title,
		birthday: profile.birthday,
		location: profile.location,
		spokenLanguages: profile.spokenLanguages,
		programmingLanguages: profile.programmingLanguages,
		affiliations: profile.affiliations,
		status: profile.status,
		interests: profile.interests.map((item) => item.label),
		activities: profile.activities,
		roles: profile.roles,
	};
}

function buildHistoryPayload(locale: Locale) {
	const { experiences, education, awards, footnotes } = getPortfolio(locale);
	return {
		locale,
		experiences,
		education,
		awards,
		footnotes,
	};
}

function buildContactPayload(locale: Locale) {
	const { profile } = getPortfolio(locale);
	return {
		locale,
		handle: profile.handle,
		availability: profile.status.availability,
		siteUrl: `${site.url}${localePath(locale)}`,
		contacts,
	};
}

function buildSkillsPayload(locale: Locale) {
	const { profile } = getPortfolio(locale);
	return {
		locale,
		roles: profile.roles.map(({ area, desc, stack }) => ({ area, desc, stack })),
		stacks,
	};
}

function buildOverviewPayload(locale: Locale) {
	const portfolio = getPortfolio(locale);
	return {
		locale,
		siteUrl: `${site.url}${localePath(locale)}`,
		profile: buildProfilePayload(locale),
		projects: portfolio.projects.map(serializeProject),
		stacks,
		experiences: portfolio.experiences,
		education: portfolio.education,
		awards: portfolio.awards,
		footnotes: portfolio.footnotes,
		contacts,
	};
}

function jsonToolResult(data: unknown) {
	return {
		content: [
			{
				type: "text" as const,
				text: JSON.stringify(data, null, 2),
			},
		],
	};
}

export function createPortfolioMcpServer(): McpServer {
	const server = new McpServer({
		name: MCP_SERVER_INFO.name,
		version: MCP_SERVER_INFO.version,
	});

	server.registerTool(
		"get_profile",
		{
			title: "Get Profile",
			description:
				"Get tettu0530's public profile, spoken and programming languages, affiliations, areas of focus, interests, and availability.",
			inputSchema: {
				locale: localeSchema.optional().describe("Response language: ja, en, or zh-CN."),
			},
			annotations: readOnlyAnnotations,
		},
		async ({ locale }) => jsonToolResult(buildProfilePayload(resolveLocale(locale))),
	);

	server.registerTool(
		"list_projects",
		{
			title: "List Projects",
			description:
				"List tettu0530's public OSS and personal projects with descriptions, tech stacks, repositories, and interactive demo links.",
			inputSchema: {
				locale: localeSchema.optional().describe("Response language: ja, en, or zh-CN."),
				kind: projectKindSchema.optional().describe("Filter by project kind: oss or personal."),
				tech: z.string().trim().min(1).optional().describe("Filter projects by technology name (case-insensitive substring match)."),
			},
			annotations: readOnlyAnnotations,
		},
		async ({ locale, kind, tech }) => {
			const resolved = resolveLocale(locale);
			const needle = tech?.toLowerCase();
			const filtered = getPortfolio(resolved).projects.filter((project) => {
				if (kind && project.kind !== kind) return false;
				if (needle && !project.tech.some((item) => item.toLowerCase().includes(needle))) return false;
				return true;
			});
			return jsonToolResult({
				locale: resolved,
				count: filtered.length,
				projects: filtered.map(serializeProject),
			});
		},
	);

	server.registerTool(
		"get_project",
		{
			title: "Get Project",
			description: "Get detailed public information for a specific project by ID.",
			inputSchema: {
				id: z.string().trim().min(1).describe("Project ID, e.g. plyfold, nowaki, pebrel, or ncs-audio-visualizer."),
				locale: localeSchema.optional().describe("Response language: ja, en, or zh-CN."),
			},
			annotations: readOnlyAnnotations,
		},
		async ({ id, locale }) => {
			const resolved = resolveLocale(locale);
			const all = getPortfolio(resolved).projects;
			const found = all.find((project) => project.id === id);
			if (!found) {
				return {
					isError: true,
					content: [
						{
							type: "text" as const,
							text: JSON.stringify(
								{
									error: `Project not found: ${id}`,
									availableIds: all.map((project) => project.id),
								},
								null,
								2,
							),
						},
					],
				};
			}
			return jsonToolResult({
				locale: resolved,
				project: serializeProject(found),
			});
		},
	);

	server.registerTool(
		"list_skills",
		{
			title: "List Skills",
			description: "List tettu0530's technical stack with categories, start years, and focus areas.",
			inputSchema: {
				locale: localeSchema.optional().describe("Response language: ja, en, or zh-CN."),
				category: stackCategorySchema.optional().describe("Filter by category: language, framework, infra, data, or design."),
				mainOnly: z.boolean().optional().describe("When true, return only primary languages marked as main."),
			},
			annotations: readOnlyAnnotations,
		},
		async ({ locale, category, mainOnly }) => {
			const resolved = resolveLocale(locale);
			const filtered = stacks.filter((item) => {
				if (category && item.category !== category) return false;
				if (mainOnly && !item.main) return false;
				return true;
			});
			return jsonToolResult({
				locale: resolved,
				count: filtered.length,
				stacks: filtered,
				roles: getPortfolio(resolved).profile.roles.map(({ area, desc, stack }) => ({ area, desc, stack })),
			});
		},
	);

	server.registerTool(
		"get_history",
		{
			title: "Get History",
			description: "Get tettu0530's public experience timeline, education, awards, and footnotes.",
			inputSchema: {
				locale: localeSchema.optional().describe("Response language: ja, en, or zh-CN."),
			},
			annotations: readOnlyAnnotations,
		},
		async ({ locale }) => jsonToolResult(buildHistoryPayload(resolveLocale(locale))),
	);

	server.registerTool(
		"get_contact",
		{
			title: "Get Contact",
			description: "Get tettu0530's public contact links (GitHub, Email, X) and collaboration availability.",
			inputSchema: {
				locale: localeSchema.optional().describe("Response language: ja, en, or zh-CN."),
			},
			annotations: readOnlyAnnotations,
		},
		async ({ locale }) => jsonToolResult(buildContactPayload(resolveLocale(locale))),
	);

	server.registerResource(
		"profile",
		"portfolio://profile",
		{
			title: "tettu0530 Profile",
			description: "Public profile and areas of focus for tettu0530.",
			mimeType: "application/json",
		},
		async (uri) => ({
			contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(buildProfilePayload(defaultLocale), null, 2) }],
		}),
	);

	server.registerResource(
		"projects",
		"portfolio://projects",
		{
			title: "tettu0530 Projects",
			description: "Public OSS and personal projects by tettu0530.",
			mimeType: "application/json",
		},
		async (uri) => ({
			contents: [
				{
					uri: uri.href,
					mimeType: "application/json",
					text: JSON.stringify(getPortfolio(defaultLocale).projects.map(serializeProject), null, 2),
				},
			],
		}),
	);

	server.registerResource(
		"skills",
		"portfolio://skills",
		{
			title: "tettu0530 Skills",
			description: "Technical stack and role breakdown for tettu0530.",
			mimeType: "application/json",
		},
		async (uri) => ({
			contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(buildSkillsPayload(defaultLocale), null, 2) }],
		}),
	);

	server.registerResource(
		"history",
		"portfolio://history",
		{
			title: "tettu0530 History",
			description: "Experience timeline, education, and awards for tettu0530.",
			mimeType: "application/json",
		},
		async (uri) => ({
			contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(buildHistoryPayload(defaultLocale), null, 2) }],
		}),
	);

	server.registerResource(
		"contact",
		"portfolio://contact",
		{
			title: "tettu0530 Contact",
			description: "Public contact links and collaboration status for tettu0530.",
			mimeType: "application/json",
		},
		async (uri) => ({
			contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(buildContactPayload(defaultLocale), null, 2) }],
		}),
	);

	server.registerResource(
		"localized-overview",
		new ResourceTemplate("portfolio://{locale}/overview", {
			list: async () => ({
				resources: locales.map((code) => ({
					uri: `portfolio://${code}/overview`,
					name: `portfolio-overview-${code}`,
					title: `tettu0530 Portfolio Overview (${code})`,
					description: `Complete public portfolio data in ${code}.`,
					mimeType: "application/json",
				})),
			}),
			complete: {
				locale: () => [...locales],
			},
		}),
		{
			title: "tettu0530 Localized Portfolio Overview",
			description: "Complete public portfolio overview localized by ja, en, or zh-CN.",
			mimeType: "application/json",
		},
		async (uri, variables) => {
			const raw = Array.isArray(variables.locale) ? variables.locale[0] : variables.locale;
			const resolved = resolveLocale(raw);
			return {
				contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(buildOverviewPayload(resolved), null, 2) }],
			};
		},
	);

	return server;
}

export function getMcpDiscoveryDocument() {
	return {
		name: MCP_SERVER_INFO.name,
		version: MCP_SERVER_INFO.version,
		protocol: "Model Context Protocol (Streamable HTTP)",
		endpoint: MCP_SERVER_INFO.endpoint,
		authentication: "none (public read-only)",
		locales,
		tools: [
			"get_profile",
			"list_projects",
			"get_project",
			"list_skills",
			"get_history",
			"get_contact",
		],
		resources: [
			"portfolio://profile",
			"portfolio://projects",
			"portfolio://skills",
			"portfolio://history",
			"portfolio://contact",
			"portfolio://{locale}/overview",
		],
		exampleClientConfig: {
			mcpServers: {
				"tettu0530-portfolio": {
					type: "http",
					url: MCP_SERVER_INFO.endpoint,
				},
			},
		},
	};
}
