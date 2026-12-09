import fs from "fs/promises";

async function readInput() {
	const input = (await fs.readFile("./09/input.txt", "utf-8")).trim();
	return input.split("\n");
}

type Cell = "." | "#" | "-" | "|" | "F" | "7" | "L" | "J";

function parseInput(lines: string[]) {
	const rows = lines.length + 2;
	const columns = lines[0]!.length + 2;
	const parsedLines = lines.map((line) => [
		"#" as const,
		...(line.split("") as Cell[]),
		"#" as const,
	]);
	return {
		rows,
		columns,
		data: [
			Array.from({ length: columns }, () => "#" as const),
			...parsedLines,
			Array.from({ length: columns }, () => "#" as const),
		],
	};
}

type Grid = ReturnType<typeof parseInput>;

const hasRight: Cell[] = ["-", "F", "L"] as const;
const hasLeft: Cell[] = ["-", "J", "7"] as const;
const hasTop: Cell[] = ["|", "J", "L"] as const;
const hasBottom: Cell[] = ["|", "F", "7"] as const;

function settle(grid: Grid, r: number, c: number): boolean | undefined {
	const at = (r: number, c: number) => grid.data[r]![c]!;
	const set = (v: Cell) => {
		grid.data[r]![c] = v;
	};

	if (at(r, c) !== ".") return;

	const top = at(r - 1, c);
	const bottom = at(r + 1, c);
	const left = at(r, c - 1);
	const right = at(r, c + 1);

	const connectsRightStrict = hasLeft.includes(right);
	const connectsLeftStrict = hasRight.includes(left);
	const connectsTopStrict = hasBottom.includes(top);
	const connectsBottomStrict = hasTop.includes(bottom);

	const connectsRightSoft = right === "." || connectsRightStrict;
	const connectsLeftSoft = left === "." || connectsLeftStrict;
	const connectsTopSoft = top === "." || connectsTopStrict;
	const connectsBottomSoft = bottom === "." || connectsBottomStrict;

	const isWallTop = top === "#" || (top !== "." && !hasBottom.includes(top));
	const isWallBottom =
		bottom === "#" || (bottom !== "." && !hasTop.includes(bottom));
	const isWallRight =
		right === "#" || (right !== "." && !hasLeft.includes(right));
	const isWallLeft = left === "#" || (left !== "." && !hasRight.includes(left));

	if (isWallTop && isWallLeft && connectsRightSoft && connectsBottomSoft) {
		set("F");
		return true;
	}
	if (isWallTop && isWallRight && connectsLeftSoft && connectsBottomSoft) {
		set("7");
		return true;
	}
	if (isWallBottom && isWallLeft && connectsTopSoft && connectsRightSoft) {
		set("L");
		return true;
	}
	if (isWallBottom && isWallRight && connectsTopSoft && connectsLeftSoft) {
		set("J");
		return true;
	}
	if (
		(connectsLeftStrict && connectsRightStrict) ||
		(isWallTop && isWallBottom && (connectsLeftStrict || connectsRightStrict))
	) {
		set("-");
		return true;
	}
	if (
		(connectsTopStrict && connectsBottomStrict) ||
		(isWallLeft && isWallRight && (connectsTopStrict || connectsBottomStrict))
	) {
		set("|");
		return true;
	}
	if (connectsRightStrict && connectsBottomStrict) {
		set("F");
		return true;
	}
	if (connectsLeftStrict && connectsBottomStrict) {
		set("7");
		return true;
	}
	if (connectsTopStrict && connectsRightStrict) {
		set("L");
		return true;
	}
	if (connectsTopStrict && connectsLeftStrict) {
		set("J");
		return true;
	}
}

const pricePerCell: Record<Cell, number> = {
	"|": 2,
	"-": 3,
	F: 5,
	"7": 7,
	L: 11,
	J: 13,
	".": 0,
	"#": 0,
};

function price(grid: Grid) {
	let res = 0;
	for (let r = 1; r < grid.rows - 1; r++) {
		for (let c = 1; c < grid.columns; c++) {
			const f = 1 + (r - 1) + (c - 1) * 1000;

			res += f * pricePerCell[grid.data[r]![c]!];
		}
	}

	return res;
}

async function main() {
	const input = await readInput();
	const grid = parseInput(input);

	let changed = true;
	while (changed) {
		changed = false;
		for (let r = 1; r < grid.rows - 1; r++) {
			for (let c = 1; c < grid.columns - 1; c++) {
				changed ||= Boolean(settle(grid, r, c));
			}
		}
	}

	for (const row of grid.data) {
		console.log(row.join(""));
	}

	console.log(price(grid));
}

void main().catch(console.error);
