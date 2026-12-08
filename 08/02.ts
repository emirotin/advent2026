const SEED = "nhvfdcbj";
const PASSWORD_START = 1241; // + 100000000000000;
const PASSWORD_LENGTH = 16;

async function main() {
	let a = SEED.split("");
	let n = 1;
	let len = a.length;
	while (len < PASSWORD_START + PASSWORD_LENGTH) {
		a.push(...a.slice(0, n).reverse());
		a = a.slice(1);
		len += n;
		n++;
	}

	// we've shifted start by n-1

	console.log(
		a.slice(PASSWORD_START - n, PASSWORD_START - n + PASSWORD_LENGTH).join(""),
	);

	// console.log(a.slice(0, 200).join(""));
}

void main().catch(console.error);
