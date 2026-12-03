import fs from "fs/promises";

async function readMap() {
	const input = (await fs.readFile("./03/input.txt", "utf-8")).trim();
	const lines = input.split("\n");
	return lines.map((l) => l.split("").map((c) => c === "#"));
}

async function main() {
	const map = await readMap();
	type Coords = { r: number; c: number };

	const ledger = new Map<string, Coords>();
	const makeId = (coords: Coords) => `${coords.r}:${coords.c}`;
	const makeTree = (coords: Coords) => {
		const k = makeId(coords);
		if (ledger.has(k)) return ledger.get(k)!;
		const result = { ...coords };
		ledger.set(k, result);
		return result;
	};
	const isTree = (coords: Coords) => ledger.has(makeId(coords));

	const trees = map
		.flatMap((row, r) =>
			row.map((cell, c) => (cell ? makeTree({ r, c }) : undefined)),
		)
		.filter((x) => x !== undefined);

	let total = 0;

	let seen = new Set<string>();

	for (let i = 0; i < trees.length - 1; i++) {
		const t1 = trees[i]!;
		for (let j = i + 1; j < trees.length; j++) {
			const t2 = trees[j]!;

			const dr = t2.r - t1.r;
			const dc = t2.c - t1.c;

			/**
			 * 1 (0, 4)
			 * 2 (4, 6): dr = 4, dc = 2
			 * 3 (6, 2): r = r2 + dc, c = c2 - dr
			 * 4 (2, 0): r = r3 - dr, c = c3 - dc
			 */
			const t3: Coords = {
				r: t2.r + dc,
				c: t2.c - dr,
			};
			const t4: Coords = {
				r: t3.r - dr,
				c: t3.c - dc,
			};

			const hash = [t1, t2, t3, t4]
				.sort((t1, t2) => {
					if (t1.r !== t2.r) return t1.r - t2.r;
					return t1.c - t2.c;
				})
				.map((t) => `${t.r}:${t.c}`)
				.join("-");

			// Can I just divide the result by 2? Seems right, easier not to verify :D
			if (seen.has(hash)) continue;
			seen.add(hash);

			total += Number(isTree(t3) && isTree(t4));
		}
	}

	console.log(total);
}

void main().catch(console.error);
