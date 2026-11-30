"use client";

import Image from "next/image";
import { useState } from "react";
import { GlassTabs } from "../liquid-glass/glass-tabs.tsx";

export type AvatarOption = {
	readonly id: string;
	readonly label: string;
	readonly src: string;
	readonly width: number;
	readonly height: number;
	readonly shape: "circle" | "rounded";
	readonly pixelated: boolean;
	readonly alt: string;
};

export default function ProfileAvatar({
	avatars,
	switchAriaLabel,
}: {
	avatars: readonly AvatarOption[];
	switchAriaLabel: string;
}) {
	const [activeId, setActiveId] = useState(avatars[0].id);
	const current = avatars.find((item) => item.id === activeId) ?? avatars[0];
	const options = avatars.map(({ id, label }) => ({ value: id, label }));

	return (
		<figure className="profile-figure">
			<div className="profile-avatar-stage" data-shape={current.shape}>
				{avatars.map((item) => {
					const active = item.id === current.id;
					return (
						<Image
							key={item.id}
							src={item.src}
							alt={active ? item.alt : ""}
							aria-hidden={!active}
							width={item.width}
							height={item.height}
							unoptimized={item.pixelated}
							sizes={item.pixelated ? undefined : "(max-width: 760px) 200px, 260px"}
							className="profile-avatar-layer"
							data-active={active ? "" : undefined}
							data-pixelated={item.pixelated ? "" : undefined}
						/>
					);
				})}
			</div>
			{avatars.length > 1 && (
				<div className="profile-avatar-switcher">
					<GlassTabs
						aria-label={switchAriaLabel}
						size="sm"
						value={current.id}
						onValueChange={setActiveId}
						options={options}
						highlightClassName="bg-white shadow-xs"
					/>
				</div>
			)}
		</figure>
	);
}
