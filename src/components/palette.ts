export const tones = {
	plyfold: { color: "#0a84ff", tint: "#e8f2ff", ink: "#0b3a73" },
	nowaki: { color: "#ff6b3d", tint: "#fff0ea", ink: "#6b2410" },
	pebrel: { color: "#bf5af2", tint: "#f7ecff", ink: "#4a1a66" },
	"ncs-audio-visualizer": { color: "#30d158", tint: "#e9f9ee", ink: "#0f4a22" },
} as const;

export type ToneId = keyof typeof tones;

export function toneOf(id: string) {
	return tones[id as ToneId] ?? tones.plyfold;
}

export const roleTones = {
	Frontend: { color: "#0a84ff", tint: "#e8f2ff" },
	Backend: { color: "#ff6b3d", tint: "#fff0ea" },
	Design: { color: "#bf5af2", tint: "#f7ecff" },
	Infra: { color: "#30d158", tint: "#e9f9ee" },
} as const;

export function roleToneOf(area: string) {
	return roleTones[area as keyof typeof roleTones] ?? roleTones.Frontend;
}

export const interestTones = {
	network: { color: "#0a84ff", tint: "#e8f2ff" },
	"ai-architecture": { color: "#bf5af2", tint: "#f7ecff" },
	security: { color: "#30d158", tint: "#e9f9ee" },
	"cross-platform": { color: "#ff6b3d", tint: "#fff0ea" },
	"ネットワーク": { color: "#0a84ff", tint: "#e8f2ff" },
	"AI アーキテクチャ": { color: "#bf5af2", tint: "#f7ecff" },
	"セキュリティ": { color: "#30d158", tint: "#e9f9ee" },
	"クロスプラットフォーム開発": { color: "#ff6b3d", tint: "#fff0ea" },
} as const;

export function interestToneOf(interest: string) {
	return interestTones[interest as keyof typeof interestTones] ?? interestTones.network;
}
