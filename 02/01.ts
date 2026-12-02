import fs from 'fs/promises';

const POINTS = 'roygbv'

function distance(from: string, to: string) {
	const j = POINTS.indexOf(to)
	const i = POINTS.indexOf(from)
	const d = j - i;
	if (d <= 0) return d + POINTS.length;
	return d
}

async function main() {
	// const program = 'vvvvvv'
	const program = (await fs.readFile('./02/input.txt', 'utf-8')).trim()
	let total = 0;
	let pos = 'r';
	for (const l of program) {
		total += distance(pos, l)
		pos = l
	}
	console.log(total)
}

void main().catch(console.error);
