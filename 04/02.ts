import fs from "fs/promises";

async function readInput() {
	const input = (await fs.readFile("./04/input.txt", "utf-8")).trim();
	return input.split("\n").join("");
	// return [
	// 	"rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r",
	// ];
}

const slotsMatch = (s1: string | undefined, s2: string | undefined) =>
	s1 && s2 && (s1 === "?" || s2 === "?" || s1 === s2);

const stringsMatch = (str1: string, str2: string) =>
	str1.length >= str2.length &&
	str2.split("").every((s2, i) => slotsMatch(str1.at(i), s2));

function findBestPattern(str: string) {
	for (let l = 1; l <= str.length; l++) {
		const candidate = str.slice(0, l);
		const filledPositions = candidate.split("");

		const slices = [];
		for (let i = l; i <= str.length; i += l) {
			slices.push(str.slice(i, i + l));
		}

		let found = true;
		for (const slice of slices) {
			if (!stringsMatch(candidate, slice)) {
				found = false;
				break;
			}
			for (let i = 0; i < slice.length; i++) {
				if (candidate.at(i) !== "?") continue;
				if (
					filledPositions[i] !== "?" &&
					slice.at(i) !== "?" &&
					slice.at(i) !== filledPositions[i]
				) {
					found = false;
					break;
				}
				if (slice.at(i) !== "?") filledPositions[i] = slice.at(i)!;
			}
			if (!found) break;
		}
		if (!found) continue;

		// console.log(str, filledPositions.join(""), l);

		return l;
	}

	return Number.POSITIVE_INFINITY;
}

async function main() {
	const input = await readInput();
	console.log(findBestPattern(input));
}

void main().catch(console.error);
