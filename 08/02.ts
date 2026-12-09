const SEED = "nhvfdcbj";
const PASSWORD_START = 1241 + 100000000000000;
const PASSWORD_LENGTH = 16;

function backtrack(k: number) {
	if (k < 1) throw new Error("wrong", { cause: { k } });
	if (k <= SEED.length) return k;
	const m = k - SEED.length;
	let n = Math.floor((Math.sqrt(8 * m + 1) - 1) / 2);
	let next = 0;
	if (m !== (n * (n + 1)) / 2) {
		n += 1;
		const shift = m - (n * (n - 1)) / 2;
		next = 2 * n - shift;
	} else {
		next = n;
	}

	return backtrack(next);
}

async function main() {
	let result = "";
	for (let i = PASSWORD_START; i < PASSWORD_START + PASSWORD_LENGTH; i++) {
		const k = backtrack(i);
		result += SEED.at(k - 1);
	}
	console.log(result);
}

void main().catch(console.error);
