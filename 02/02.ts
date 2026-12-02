import fs from 'fs/promises';

const POINTS = 'roygbv'

function* best(from: string) {
	yield from
	const j = POINTS.indexOf(from)
	for (let i = j - 1; i != j; i--) {
		if (i < 0) i += POINTS.length;
		yield POINTS[i]!;
	}
}

function distance(from: string, to: string) {
	const j = POINTS.indexOf(to)
	const i = POINTS.indexOf(from)
	const d = j - i;
	if (d <= 0) return d + POINTS.length;
	return d
}

async function main() {
	// const options = 'vrvbvg'.split('')
	const options = (await fs.readFile('./02/input.txt', 'utf-8')).trim().split('')
	let total = 0;
	let pos = 'r';
	while (options.length > 0) {
		for (const o of best(pos)) {
			let i = options.indexOf(o)
			if (i < 0) continue
			options.splice(i, 1)
			total += distance(pos, o)
			pos = o
			break
		}
	}
	console.log(total)
}

void main().catch(console.error);
