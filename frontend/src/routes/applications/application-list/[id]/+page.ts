/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	return {
		applicationId: params.id,
	}
}
