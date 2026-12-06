import fs from "fs/promises";
import uniqBy from "lodash/uniqBy";

async function readInput() {
	// 	const input = `7-8
	// 6-9,8
	// 1-4,6
	// 5-7,6,2
	// 9-2,4
	// 3-1
	// 8-3`;
	const input = (await fs.readFile("./06/input.txt", "utf-8")).trim();
	return input.split("\n");
}

class Node {
	connections: Node[] = [];
	constructor(public readonly label: string) {}
	connect(other: Node) {
		this.connections = uniqBy(
			[...this.connections, other],
			(node) => node.label,
		);
		other.connections = uniqBy(
			[...other.connections, this],
			(node) => node.label,
		);
	}
}

function parseGraph(lines: string[]) {
	const ledger = new Map<string, Node>();
	const buildNode = (label: string): Node => {
		if (ledger.has(label)) return ledger.get(label)!;
		const node = new Node(label);
		ledger.set(label, node);
		return node;
	};
	for (const line of lines) {
		const [from, tos] = line.split("-");
		const fromNode = buildNode(from!);
		for (const to of tos!.split(",")) {
			const other = buildNode(to);
			fromNode.connect(other);
		}
	}
	return ledger;
}

async function main() {
	const input = await readInput();
	const graph = parseGraph(input);

	const total = Array.from(graph.keys()).length;
	const n = Math.sqrt(total);
	if (total !== n * n || n % 2 === 0) throw new Error("bad count");

	// n rows of n - 1 horizontal edges
	// same vertically
	// plus each edge counted twice
	const totalEdges = n * (n - 1) * 4;
	// const seen = new Set<string>();
	const seenEdges = new Set<string>();

	const recordEdge = (from: Node, to: Node) => {
		seenEdges.add(`${from.label}-${to.label}`);
		seenEdges.add(`${to.label}-${from.label}`);
	};

	const pickNode = (from: Node) =>
		from.connections.find((to) => !seenEdges.has(`${from.label}-${to.label}`));

	let tl = graph.values().find((n) => n.connections.length === 2)!;
	let bl = tl.connections[1]!;

	const matrix = Array.from({ length: n }, () =>
		Array.from({ length: n }, () => null as Node | null),
	);

	let r = 0;
	let c = 0;

	while (seenEdges.size < totalEdges) {
		matrix[r]![c] = tl;
		matrix[r + 1]![c] = bl;
		recordEdge(tl, bl);

		let tr = matrix[r]![c + 1] ?? pickNode(tl);

		// end of row
		if (!tr) {
			r += 1;
			c = 0;
			tl = matrix[r]![0]!;
			const nextBl = matrix[r + 1]![0] ?? pickNode(tl);
			if (!nextBl) throw new Error("bl not found");
			bl = nextBl;
			continue;
		}

		recordEdge(tl, tr);
		matrix[r]![c + 1] = tr;
		const br = tr.connections.find(
			(n) => n !== tl && bl.connections.includes(n),
		);
		if (!br) throw new Error("br not found");

		recordEdge(bl, br);
		recordEdge(tr, br);
		matrix[r + 1]![c + 1] = br;
		c += 1;
		tl = tr;
		bl = br;
	}

	const half = Math.floor(n / 2);
	console.log(matrix[half]![half]?.label ?? null);
}

void main().catch(console.error);
