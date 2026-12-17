import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ModeToggle() {
	const { theme, setTheme } = useTheme();

	return (
		<label className="relative inline-flex size-8 items-center justify-center rounded-md hover:bg-accent focus-within:ring-2 focus-within:ring-ring">
			<Sun
				aria-hidden="true"
				className="size-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
			/>
			<Moon
				aria-hidden="true"
				className="absolute size-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
			/>
			<select
				aria-label="Toggle theme"
				className="absolute inset-0 size-full cursor-pointer opacity-0"
				value={theme ?? "system"}
				onChange={(event) => setTheme(event.currentTarget.value)}
			>
				<option value="light">Light</option>
				<option value="dark">Dark</option>
				<option value="system">System</option>
			</select>
		</label>
	);
}
