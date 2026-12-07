const EPS = 1e-9;
const isZero = (x: number) => Math.abs(x) < EPS;

class Matrix {
	data: number[][];
	rows: number;
	columns: number;
	constructor(m: number[][]) {
		this.data = m.map((row) => row.slice());
		this.rows = m.length;
		this.columns = m[0]?.length ?? 0;
	}

	swapLines(i: number, j: number) {
		if (i === j) return;
		const tmp = this.data[i]!;
		this.data[i] = this.data[j]!;
		this.data[j] = tmp;
	}

	mulLine(i: number, c: number) {
		this.data[i] = this.data[i]!.map((x) => x * c);
	}

	addMulLine(to: number, from: number, c: number) {
		this.data[to] = this.data[to]!.map((x, i) => x + this.data[from]![i]! * c);
	}
}

const unknown = Symbol.for("unknown");
export type Unknown = typeof unknown;

/**
 * Solves m · x = v as far as possible.
 * Returns, for each label, its value if uniquely determined, or `unknown`
 * if it is free or depends on free variables.
 * Throws if the system is inconsistent.
 */
export function solve(m: number[][], v: number[], varLabels: string[]) {
	const cols = varLabels.length;
	// Augmented matrix [m | v]; the last column is the right-hand side.
	const a = new Matrix(m.map((row, i) => [...row, v[i]!]));
	const rows = a.rows;

	// Gauss–Jordan elimination to reduced row-echelon form.
	const pivotCols: number[] = [];
	let r = 0;
	for (let c = 0; c < cols && r < rows; c++) {
		let best = r;
		for (let i = r + 1; i < rows; i++) {
			if (Math.abs(a.data[i]![c]!) > Math.abs(a.data[best]![c]!)) best = i;
		}
		if (isZero(a.data[best]![c]!)) continue; // no pivot here: free column

		a.swapLines(best, r);
		const pivot = a.data[r]![c]!;
		a.mulLine(r, 1 / pivot);
		a.data[r]![c] = 1;

		for (let i = 0; i < rows; i++) {
			if (i === r) continue;
			const f = a.data[i]![c]!;
			if (isZero(f)) continue;
			a.addMulLine(i, r, -f);
			a.data[i]![c] = 0;
		}

		pivotCols.push(c);
		r++;
	}

	// Rows below the last pivot are all-zero on the left; RHS must be zero too.
	for (let i = r; i < rows; i++) {
		if (!isZero(a.data[i]![cols]!)) throw new Error("unsolvable");
	}

	const solution = new Map<string, number | Unknown>(
		varLabels.map((l) => [l, unknown] as const),
	);
	const isPivot = new Set(pivotCols);
	pivotCols.forEach((c, i) => {
		const row = a.data[i]!;
		const dependsOnFree = row.some(
			(x, j) => j < cols && !isPivot.has(j) && !isZero(x),
		);
		if (!dependsOnFree) solution.set(varLabels[c]!, row[cols]!);
	});

	return solution;
}
