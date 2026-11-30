import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createPortfolioMcpServer, getMcpDiscoveryDocument } from "../../../src/mcp/server.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const corsHeaders: Record<string, string> = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version",
	"Access-Control-Expose-Headers": "Mcp-Session-Id, MCP-Protocol-Version",
	"Cache-Control": "no-store",
};

function withCors(response: Response): Response {
	const headers = new Headers(response.headers);
	for (const [key, value] of Object.entries(corsHeaders)) {
		headers.set(key, value);
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

export async function POST(request: Request): Promise<Response> {
	const server = createPortfolioMcpServer();
	const transport = new WebStandardStreamableHTTPServerTransport({
		sessionIdGenerator: undefined,
		enableJsonResponse: true,
	});

	try {
		await server.connect(transport);
		const response = await transport.handleRequest(request);
		return withCors(response);
	} catch {
		return new Response(
			JSON.stringify({
				jsonrpc: "2.0",
				error: { code: -32603, message: "Internal server error" },
				id: null,
			}),
			{
				status: 500,
				headers: { ...corsHeaders, "Content-Type": "application/json" },
			},
		);
	} finally {
		await transport.close().catch(() => {});
		await server.close().catch(() => {});
	}
}

export async function GET(request: Request): Promise<Response> {
	const accept = request.headers.get("accept") ?? "";
	if (accept.includes("text/event-stream")) {
		return new Response(
			JSON.stringify({
				jsonrpc: "2.0",
				error: { code: -32000, message: "Method not allowed: stateless server does not expose a standalone SSE stream." },
				id: null,
			}),
			{
				status: 405,
				headers: {
					...corsHeaders,
					Allow: "POST",
					"Content-Type": "application/json",
				},
			},
		);
	}

	return new Response(JSON.stringify(getMcpDiscoveryDocument(), null, 2), {
		status: 200,
		headers: {
			...corsHeaders,
			"Content-Type": "application/json; charset=utf-8",
		},
	});
}

export async function DELETE(): Promise<Response> {
	return new Response(
		JSON.stringify({
			jsonrpc: "2.0",
			error: { code: -32000, message: "Method not allowed: stateless server has no sessions to close." },
			id: null,
		}),
		{
			status: 405,
			headers: {
				...corsHeaders,
				Allow: "GET, POST, OPTIONS",
				"Content-Type": "application/json",
			},
		},
	);
}

export async function OPTIONS(): Promise<Response> {
	return new Response(null, {
		status: 204,
		headers: corsHeaders,
	});
}
