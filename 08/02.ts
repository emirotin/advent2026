const SEED = "nhvfdcbj";
const PASSWORD_START = 1241 + 100000000000000;
const PASSWORD_LENGTH = 16;

async function main() {
	let a = SEED.split("");
	let n = 1;
	let len = a.length;
	let shift = 0;
	while (len < PASSWORD_START + PASSWORD_LENGTH) {
		a.push(...a.slice(0, n).reverse());
		a = a.slice(1);
		len += n;
		shift += 1;
		n++;
	}

	console.log(
		a
			.slice(
				PASSWORD_START - 1 - shift,
				PASSWORD_START - 1 + PASSWORD_LENGTH - shift,
			)
			.join(""),
	);

	// console.log(a.slice(0, 200).join(""));
}

void main().catch(console.error);
