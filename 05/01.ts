import fs from "fs/promises";

async function readInput() {
	const input = (await fs.readFile("./05/input.txt", "utf-8")).trim();
	return input.split(" ");
	// return ["?rv", "o??v???y", "??bg?v??", "??b?????", "???"];
}

type Button =
	| { type: "oct" }
	| { type: "bksp" }
	| { type: "append"; n: number }
	| {
			type: "mul";
			by: number;
	  }
	| { type: "div"; by: number }
	| { type: "replace"; from: number; to: number };

const parseButton = (btn: string): Button => {
	if (btn.at(0) !== "[" || btn.at(-1) !== "]")
		throw new Error("malformed", { cause: { btn } });
	btn = btn.slice(1, -1);

	if (btn === "oct") return { type: "oct" };
	if (btn === "bksp") return { type: "bksp" };
	if (btn.at(0) === "*")
		return { type: "mul", by: Number.parseInt(btn.slice(1)) };
	if (btn.at(0) === "/")
		return { type: "div", by: Number.parseInt(btn.slice(1)) };
	if (btn.match(/^\d+$/)) return { type: "append", n: Number.parseInt(btn) };

	const parts = btn.split("->");
	if (parts.length === 2)
		return {
			type: "replace",
			from: Number.parseInt(parts[0]!),
			to: Number.parseInt(parts[1]!),
		};

	throw new Error("unknown", { cause: { btn } });
};

const applyButton = (state: number, btn: Button): number => {
	switch (btn.type) {
		case "append":
			return state
				? Number.parseInt(state.toString() + btn.n.toString())
				: btn.n;
		case "mul":
			return state * btn.by;
		case "div":
			return Math.floor(state / btn.by);
		case "bksp": {
			if (!state) return state;
			const s = state.toString().slice(0, -1);
			return s ? Number.parseInt(s) : 0;
		}
		case "oct": {
			const s = state.toString(8);
			return Number.parseInt(s);
		}
		case "replace": {
			const s = state
				.toString()
				.replaceAll(btn.from.toString(), btn.to.toString());
			return Number.parseInt(s);
		}
		default:
			throw new Error("unrecognized", { cause: { btn } });
	}
};

const GEN = 3;

async function main() {
	const input = await readInput();
	const buttons = input.map(parseButton);

	let all = new Set([0]);
	let last = new Set([0]);

	for (let gen = 1; gen <= GEN; gen++) {
		const next = new Set<number>();
		for (const state of last.values()) {
			for (const btn of buttons) {
				next.add(applyButton(state, btn));
			}
		}
		all = all.union(next);
		last = next;
	}

	console.log([...all].reduce((a, b) => a + b, 0));
}

void main().catch(console.error);
