import fs from "fs/promises";

async function readMap() {
	const input = (await fs.readFile("./03/input.txt", "utf-8")).trim();
	const lines = input.split("\n");
	return lines.map((l) => l.split("").map((c) => c === "#"));
}

async function main() {
	const map = await readMap();
	const isTree = (r: number, c: number) => Boolean(map[r]?.[c]);
	let total = 0;
	for (let rtl = 0; rtl < map.length; rtl++) {
		const row = map[rtl]!;
		for (let ctl = 0; ctl < row.length - 1; ctl++) {
			if (!isTree(rtl, ctl)) continue;
			for (let ctr = ctl + 1; ctr < row.length; ctr++) {
				if (!isTree(rtl, ctr)) continue;
				const size = ctr - ctl;
				total += Number(
					isTree(rtl + size, ctl) && isTree(rtl + size, ctl + size),
				);
			}
		}
	}

	console.log(total);
}

void main().catch(console.error);
