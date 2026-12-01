import fs from 'fs/promises';

async function main() {
	const lines = (await fs.readFile('./01/input.txt', 'utf-8')).trim().split('\n')
	const m = new Map<string, number>();
	for (const l of lines) {
		m.set(l, 1 + (m.get(l) ?? 0))
	}
	const sorted = Array.from(m.entries()).sort(([_1, c1], [_2, c2]) => c1 - c2);
	console.log(sorted.slice(0, 3).map(([l]) => l).reduce((a, b) => a * Number.parseInt(b), 1))
}

void main().catch(console.error);
