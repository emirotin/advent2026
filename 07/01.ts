import fs from "fs/promises";

async function readInput() {
	// 	const input = `A is at 10606,13707
	// B is +17,-161 from A
	// C is -91,+60 from D
	// E is at 10379,13888
	// G is +0,-0 from H
	// SHOVEL is between F and C
	// F is at 9960,13817
	// D is between E and B`;
	const input = (await fs.readFile("./07/input.txt", "utf-8")).trim();
	return input.split("\n");
}

type Rule =
	| { type: "between"; first: string; second: string }
	| { type: "from"; x: number; y: number; ref: string }
	| { type: "at"; x: number; y: number };

class Node {
	x: undefined | number;
	y: undefined | number;
	settled: boolean = false;
	constructor(
		public readonly label: string,
		public readonly rule: Rule,
	) {}
	settle(x: number, y: number) {
		this.x = x;
		this.y = y;
		this.settled = true;
		Object.freeze(this);
	}
}

interface SettledNode {
	x: number;
	y: number;
	settled: true;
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
	const buildNode = (label: string, rule: Rule): Node => {
		if (ledger.has(label)) return ledger.get(label)!;
		const node = new Node(label, rule);
		ledger.set(label, node);
		return node;
	};
	for (const line of lines) {
		const [label, rule] = parseLine(line);
		buildNode(label, rule);
	}
	return ledger;
}

function settleNode(ledger: Map<string, Node>, label: string): SettledNode {
	const node = ledger.get(label);
	if (!node) throw new Error("not found", { cause: { label } });

	if (node.settled) return node as SettledNode;

	const rule = node.rule;
	switch (rule.type) {
		case "at": {
			node.settle(rule.x, rule.y);
			break;
		}
		case "from": {
			const ref = settleNode(ledger, rule.ref);
			node.settle(ref.x! + rule.x, ref.y! + rule.y);
			break;
		}
		case "between": {
			const first = settleNode(ledger, rule.first);
			const second = settleNode(ledger, rule.second);
			node.settle((first.x + second.x) / 2, (first.y + second.y) / 2);
		}
	}

	if (!node.settled) throw new Error("error settling", { cause: { node } });
	return node as SettledNode;
}

async function main() {
	const input = await readInput();
	const nodes = parseInput(input);

	const shovel = settleNode(nodes, "SHOVEL");
	console.log([shovel.x, shovel.y].join(","));
}

void main().catch(console.error);
