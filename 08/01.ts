import fs from "fs/promises";

const SEED = "nhvfdcbj";
const PASSWORD_START = 1241;
const PASSWORD_LENGTH = 16;

async function main() {
	let a = SEED.split("");
	let n = 1;
	while (a.length < PASSWORD_START + PASSWORD_LENGTH) {
		a.push(...a.slice(n - 1, n * 2 - 1).reverse());
		n++;
	}

	console.log(
		a.slice(PASSWORD_START - 1, PASSWORD_START - 1 + PASSWORD_LENGTH).join(""),
	);
}

void main().catch(console.error);
