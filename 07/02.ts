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

type SymbolicExpression = readonly [number, ...Array<[symbol, number]>];
type Expression = SymbolicExpression | number;

function simplifyExp(exp: Expression): Expression | number {
	if (typeof exp === "number") return exp;
	let [fixed, ...symbols] = exp;
	symbols = symbols!.filter(([_s, n]) => n !== 0);
	return symbols.length === 0 ? fixed : ([fixed, ...symbols] as const);
}

function addExp(first: Expression, second: Expression): Expression | number {
	if (typeof first === "number") first = [first];
	if (typeof second === "number") second = [second];

	const fixed = first[0] + second[0];

	const allSymbols = new Map<symbol, number>(
		first.slice(1) as Array<[symbol, number]>,
	);
	for (const [s, n] of second.slice(1) as Array<[symbol, number]>) {
		allSymbols.set(s, n + (allSymbols.get(s) ?? 0));
	}

	const exp = [fixed, ...allSymbols.entries()] as const;
	return simplifyExp(exp);
}

function mulExp(exp: Expression, mul: number): Expression | number {
	if (typeof exp === "number") return exp * mul;

	let [fixed, ...symbols] = exp;
	symbols = symbols.map(([s, n]) => [s, n * mul]);
	const newExp = [fixed * mul, ...symbols] as const;
	return simplifyExp(newExp);
}

class Node {
	x: Expression;
	y: Expression;

	constructor(
		public readonly label: string,
		public readonly rule: Rule | null,
	) {
		this.x = [0, [Symbol.for(`${label}.x`), 1] as const];
		this.y = [0, [Symbol.for(`${label}.y`), 1] as const];
	}
	settle(x: Expression, y: Expression) {
		this.x = x;
		this.y = y;
		Object.freeze(this);
	}
	get settled(): boolean {
		return typeof this.x === "number" && typeof this.y === "number";
	}
}

interface SettledNode {
	x: number;
	y: number;
	settled: true;
}

interface UnsettledNode {
	x: Expression;
	y: Expression;
	settled: false;
}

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
	const ledger = new Map<string, Node>();
	const rightLabels = new Set<string>();
	const buildNode = (label: string, rule: Rule | null): Node => {
		if (ledger.has(label)) return ledger.get(label)!;
		const node = new Node(label, rule);
		ledger.set(label, node);
		return node;
	};
	for (const line of lines) {
		const [label, rule] = parseLine(line);
		buildNode(label, rule);
		switch (rule.type) {
			case "from": {
				rightLabels.add(rule.ref);
				break;
			}
			case "between": {
				rightLabels.add(rule.first);
				rightLabels.add(rule.second);
			}
		}
	}
	for (const label of rightLabels.values()) {
		buildNode(label, null);
	}
	return ledger;
}

function settleNode(
	ledger: Map<string, Node>,
	label: string,
): SettledNode | UnsettledNode {
	const node = ledger.get(label);
	if (!node) throw new Error("not found", { cause: { label } });

	if (node.settled) return node as SettledNode;

	const rule = node.rule;
	if (!rule) return node as UnsettledNode;

	switch (rule.type) {
		case "at": {
			node.settle(rule.x, rule.y);
			break;
		}
		case "from": {
			const ref = settleNode(ledger, rule.ref);
			node.settle(addExp(ref.x, rule.x), addExp(ref.y, rule.y));
			break;
		}
		case "between": {
			const first = settleNode(ledger, rule.first);
			const second = settleNode(ledger, rule.second);
			node.settle(
				mulExp(addExp(first.x, second.x), 1 / 2),
				mulExp(addExp(first.y, second.y), 1 / 2),
			);
		}
	}

	return node.settled ? (node as SettledNode) : (node as UnsettledNode);
}

async function main() {
	const input = await readInput();
	const nodes = parseInput(input);

	const x = settleNode(nodes, "X");
	console.log([x.x, x.y]);
}

void main().catch(console.error);
