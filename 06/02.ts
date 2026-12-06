import fs from "fs/promises";
import uniqBy from "lodash/uniqBy";

async function readInput() {
	/*const input = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;*/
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

function buildMatrix(graph: Map<string, Node>) {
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

	return matrix;
}

function rotate<T>(m: T[][]) {
	const n = m.length;
	const newM = Array.from({ length: n }, () => Array.from<T>({ length: n }));
	for (let i = 0; i < n; i++) {
		for (let j = 0; j < n; j++) {
			newM[n - j - 1]![i] = m[i]![j]!;
		}
	}
	return newM;
}

function flip<T>(m: T[][]) {
	const n = m.length;
	const newM = Array.from({ length: n }, () => Array.from<T>({ length: n }));
	for (let i = 0; i < n; i++) {
		for (let j = 0; j < n; j++) {
			newM[n - 1 - i]![j] = m[i]![j]!;
		}
	}
	return newM;
}

function findCoords<T>(m: T[][], o: T): Coords {
	const n = m.length;
	for (let i = 0; i < n; i++) {
		for (let j = 0; j < n; j++) {
			if (m[i]?.[j] === o) return [i, j];
		}
	}
	throw new Error("not found");
}

type Coords = [number, number];

// const COORDS_1: Coords = [11, 20];
// const COORDS_2: Coords = [10, 22];
// const COORDS_3: Coords = [12, 20];
// const TARGET = "7";
const COORDS_1: Coords = [47, 30];
const COORDS_2: Coords = [29, 59];
const COORDS_3: Coords = [56, 35];
const TARGET = "2026";

const isSameDist = (
	coordsA: Coords,
	coordsB: Coords,
	expectedA: Coords,
	expectedB: Coords,
) =>
	coordsB[0] - coordsA[0] === expectedB[0] - expectedA[0] &&
	coordsB[1] - coordsA[1] === expectedB[1] - expectedA[1];

async function main() {
	const input = await readInput();
	const graph = parseGraph(input);

	const m = buildMatrix(graph);
	const ms = [m];
	ms[1] = rotate(ms[0]!);
	ms[2] = rotate(ms[1]!);
	ms[3] = rotate(ms[2]!);
	ms[4] = rotate(flip(m));
	ms[5] = rotate(ms[4]!);
	ms[6] = rotate(ms[5]!);
	ms[7] = rotate(ms[6]!);

	for (const matrix of ms) {
		const coords1 = findCoords(matrix, graph.get("1")!);
		const coords2 = findCoords(matrix, graph.get("2")!);
		const coords3 = findCoords(matrix, graph.get("3")!);

		if (
			isSameDist(coords1, coords2, COORDS_1, COORDS_2) &&
			isSameDist(coords1, coords3, COORDS_1, COORDS_3) &&
			isSameDist(coords2, coords3, COORDS_2, COORDS_3)
		) {
			const shift: Coords = [
				COORDS_1[0] - coords1[0],
				COORDS_1[1] - coords1[1],
			];
			const coords = findCoords(matrix, graph.get(TARGET)!);
			const result = [coords[0] + shift[0], coords[1] + shift[1]];
			console.log(result.join(","));
			return;
		}
	}

	throw new Error("no solution");
}

void main().catch(console.error);
