import fs from "fs/promises";

async function readInput() {
	/*const input = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`;*/
	const input = (await fs.readFile("./07/input.txt", "utf-8")).trim();
	return input.split("\n");
}

type Rule =
	| { type: "between"; first: string; second: string }
	| { type: "from"; x: number; y: number; ref: string }
	| { type: "at"; x: number; y: number };

function parseCoords(s: string): { x: number; y: number } {
	const parts = s.split(",");
	if (parts.length !== 2) throw new Error("bad coords", { cause: { s } });
	const x = Number.parseInt(parts[0]!);
	const y = Number.parseInt(parts[1]!);
	if (Number.isNaN(x) || Number.isNaN(y))
		throw new Error("bad coords", { cause: { s } });
	return { x, y };
}

function parseLine(line: string): [string, Rule] {
	const tokens = line.split(" ");
	if (tokens.length === 4 && tokens[1] === "is" && tokens[2] === "at") {
		return [
			tokens[0]!,
			{
				type: "at",
				...parseCoords(tokens[3]!),
			},
		];
	}
	if (
		tokens.length === 6 &&
		tokens[1] === "is" &&
		tokens[2] === "between" &&
		tokens[4] === "and"
	) {
		return [
			tokens[0]!,
			{
				type: "between",
				first: tokens[3]!,
				second: tokens[5]!,
			},
		];
	}
	if (tokens.length === 5 && tokens[1] === "is" && tokens[3] === "from") {
		return [
			tokens[0]!,
			{
				type: "from",
				...parseCoords(tokens[2]!),
				ref: tokens[4]!,
			},
		];
	}
	throw new Error("bad input", { cause: { line } });
}

function parseInput(lines: string[]) {
	const allVars = new Set<string>();
	const rules: Array<[label, Rule]> = [];
	for (const line of lines) {
		const [label, rule] = parseLine(line);
		rules.push([label, rule]);

		allVars.add(label);
		switch (rule.type) {
			case "from": {
				allVars.add(rule.ref);
				break;
			}
			case "between": {
				allVars.add(rule.first);
				allVars.add(rule.second);
			}
		}
	}

	const vars = [...allVars.values()];
	const n = vars.length;
	const mx = Array.from({ length: rules.length }, () =>
		Array.from({ length: n + 1 }, () => 0),
	);
	const my = Array.from({ length: rules.length }, () =>
		Array.from({ length: n + 1 }, () => 0),
	);

	for (let rowIndex = 0; rowIndex < rules.length; rowIndex++) {
		const [label, rule] = rules[rowIndex]!;
		const rx = mx[rowIndex]!;
		const ry = my[rowIndex]!;
		const i = vars.indexOf(label);
		rx[i] = 1;
		ry[i] = 1;

		switch (rule.type) {
			case "at": {
				rx[n] = rule.x;
				ry[n] = rule.y;
				break;
			}
			case "from": {
				const j = vars.indexOf(rule.ref);
				rx[j] = -1;
				ry[j] = -1;
				rx[n] = rule.x;
				ry[n] = rule.y;
				break;
			}
			case "between": {
				const j = vars.indexOf(rule.first);
				const k = vars.indexOf(rule.second);
				rx[j] = -1 / 2;
				rx[k] = -1 / 2;
				ry[j] = -1 / 2;
				ry[k] = -1 / 2;
				break;
			}
		}
	}

	return { vars, mx, my };
}

type Matrix = number[][];
type Vars = string[];

function resolveVar(m: Matrix, vs: Vars, v: string, value: number) {
	const col = vs.indexOf(v);
	for (const row of m) {
		const [c] = row.splice(col, 1);
		const n = row.length;
		row[n - 1]! -= value * c!;
	}
	vs.splice(col, 0);
}

function solveMatrix(m: Matrix, vs: Vars, target: string) {
	let rowIndex = 0;
	while (rowIndex < m.length) {
		const row = m[rowIndex]!;
		const lhs = row.slice(0, -1);
		const rhs = row.at(-1)!;
		if (lhs.filter((x) => x !== 0).length > 1) {
			rowIndex++;
			continue;
		}
		const i = lhs.findIndex((x) => x !== 0);
		if (i < 0 && rhs !== 0) throw new Error("unsolvable", { cause: { row } });
		if (i < 0 && rhs === 0) {
			m.splice(rowIndex, 1);
			continue;
		}
		const value = rhs / row[i]!;
		if (vs[i] === target) return value;
		resolveVar(m, vs, vs[i]!, value);
	}
}

async function main() {
	const input = await readInput();
	const { vars, mx, my } = parseInput(input);
	const x = solveMatrix(mx, vars, "X");
	const y = solveMatrix(my, vars, "Y");
	console.log(x, y);
}

void main().catch(console.error);
