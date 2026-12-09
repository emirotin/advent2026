import fs from "fs/promises";

async function readInput() {
	const input = (await fs.readFile("./09/input.txt", "utf-8")).trim();
	return input.split("\n");
}

const unknown = ".";
const obstacle = "#";
type Obstacle = typeof obstacle;
type FilledCell = "-" | "|" | "F" | "7" | "L" | "J";
type Unknown = typeof unknown;
type ParsedCell = FilledCell | Obstacle | Unknown;
type GridCell = FilledCell | Obstacle | readonly FilledCell[];

function parseInput(lines: string[]) {
	const rows = lines.length + 2;
	const columns = lines[0]!.length + 2;
	const parsedLines = lines.map((line) => [
		"#" as const,
		...(line.split("") as ParsedCell[]),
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

type ParsedGrid = ReturnType<typeof parseInput>;

const pricePerCell: Record<FilledCell, number> = {
	"|": 2,
	"-": 3,
	F: 5,
	"7": 7,
	L: 11,
	J: 13,
};

function price(grid: WorkingGrid) {
	let res = 0;
	for (let r = 1; r < grid.rows - 1; r++) {
		for (let c = 1; c < grid.columns; c++) {
			const f = 1 + (r - 1) + (c - 1) * 1000;

			const cell = grid.data[r]![c]!;
			res +=
				f *
				(cell == obstacle || Array.isArray(cell)
					? 0
					: pricePerCell[cell as FilledCell]);
		}
	}

	return res;
}

function prepareGrid(grid: ParsedGrid) {
	const newData = grid.data.map((row) =>
		row.map((cell) =>
			cell === unknown
				? (["-", "|", "F", "L", "7", "J"] as readonly FilledCell[])
				: cell,
		),
	);

	return {
		rows: grid.rows,
		columns: grid.columns,
		data: newData,
	};
}

type WorkingGrid = ReturnType<typeof prepareGrid>;

function clone(grid: WorkingGrid) {
	return {
		rows: grid.rows,
		columns: grid.columns,
		data: grid.data.map((row) =>
			row.map((c) =>
				Array.isArray(c)
					? (c.slice() as readonly FilledCell[])
					: (c as FilledCell | Obstacle),
			),
		),
	};
}

function flatten(grid: WorkingGrid): { grid: WorkingGrid; changed: boolean } {
	const newGrid = clone(grid);
	let changed = false;

	for (let r = 1; r < newGrid.rows - 1; r++) {
		const row = newGrid.data[r]!;
		for (let c = 1; c < newGrid.columns - 1; c++) {
			if (Array.isArray(row[c]) && row[c]?.length === 1) {
				row[c] = row[c]![0]! as FilledCell;
				changed = true;
			}
		}
	}

	return { grid: newGrid, changed };
}

const hasRight = (cell: GridCell) =>
	cell !== obstacle &&
	!Array.isArray(cell) &&
	["-", "F", "L"].includes(cell as FilledCell);
const hasLeft = (cell: GridCell) =>
	cell !== obstacle &&
	!Array.isArray(cell) &&
	["-", "J", "7"].includes(cell as FilledCell);
const hasTop = (cell: GridCell) =>
	cell !== obstacle &&
	!Array.isArray(cell) &&
	["|", "J", "L"].includes(cell as FilledCell);
const hasBottom = (cell: GridCell) =>
	cell !== obstacle &&
	!Array.isArray(cell) &&
	["|", "F", "7"].includes(cell as FilledCell);

const cannotConnectRight = (cell: GridCell) =>
	!Array.isArray(cell) &&
	(cell === obstacle || !["-", "F", "L"].includes(cell as FilledCell));
const cannotConnectLeft = (cell: GridCell) =>
	!Array.isArray(cell) &&
	(cell === obstacle || !["-", "J", "7"].includes(cell as FilledCell));
const cannotConnectTop = (cell: GridCell) =>
	!Array.isArray(cell) &&
	(cell === obstacle || !["|", "J", "L"].includes(cell as FilledCell));
const cannotConnectBottom = (cell: GridCell) =>
	!Array.isArray(cell) &&
	(cell === obstacle || !["|", "F", "7"].includes(cell as FilledCell));

function reduceCell(
	grid: WorkingGrid,
	r: number,
	c: number,
): { v: GridCell; changed: boolean } {
	const at = (r: number, c: number) => grid.data[r]![c]!;
	const v = at(r, c);
	if (!Array.isArray(v)) return { v, changed: false };

	let newV = [...v] as FilledCell[];
	const top = at(r - 1, c);
	const bottom = at(r + 1, c);
	const left = at(r, c - 1);
	const right = at(r, c + 1);

	if (hasRight(left) && hasLeft(right)) {
		return { v: "-" as const, changed: true };
	}
	if (hasBottom(top) && hasTop(bottom)) {
		return { v: "|" as const, changed: true };
	}
	if (hasRight(left) && hasTop(bottom)) {
		return { v: "7" as const, changed: true };
	}
	if (hasLeft(right) && hasTop(bottom)) {
		return { v: "F" as const, changed: true };
	}
	if (hasRight(left) && hasBottom(top)) {
		return { v: "J" as const, changed: true };
	}
	if (hasLeft(right) && hasBottom(top)) {
		return { v: "L" as const, changed: true };
	}

	if (cannotConnectRight(left)) {
		newV = newV.filter((c) => !hasLeft(c));
	}
	if (cannotConnectLeft(right)) {
		newV = newV.filter((c) => !hasRight(c));
	}
	if (cannotConnectBottom(top)) {
		newV = newV.filter((c) => !hasTop(c));
	}
	if (cannotConnectTop(bottom)) {
		newV = newV.filter((c) => !hasBottom(c));
	}

	return newV.length < v.length
		? {
				v: newV,
				changed: true,
			}
		: { v, changed: false };
}

function reduce(grid: WorkingGrid): { grid: WorkingGrid; changed: boolean } {
	const newGrid = clone(grid);
	let changed = false;

	for (let r = 1; r < grid.rows - 1; r++) {
		for (let c = 1; c < newGrid.columns - 1; c++) {
			const res = reduceCell(newGrid, r, c);
			if (res.changed) {
				newGrid.data[r]![c] = res.v;
				changed = true;
			}
		}
	}

	return { grid: newGrid, changed };
}

function print(grid: WorkingGrid) {
	for (let r = 1; r < grid.rows - 1; r++) {
		console.log(
			grid.data[r]!.slice(1, -1)
				.map((c) => (Array.isArray(c) ? c.length : c))
				.join(""),
		);
	}
	console.log();
}

async function main() {
	const input = await readInput();
	const parsedGrid = parseInput(input);

	let grid = prepareGrid(parsedGrid);

	let changed = true;
	while (changed) {
		changed = false;

		const resF = flatten(grid);
		if (resF.changed) {
			changed = true;
			grid = resF.grid;
		}

		const resR = reduce(grid);
		if (resR.changed) {
			changed = true;
			grid = resR.grid;
		}
	}

	console.log(price(grid));
}

void main().catch(console.error);
