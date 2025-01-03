const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'

/** @type {import('./$types').PageLoad} */
export async function load({ fetch, cookies }) {
	const getAssociations = async () => {
		const sessionid = cookies.get('connect.sid')
		try {
			const res = await fetch(`http://backend:3000/api/${realmName}/associations`, {
				headers: {
					Cookie: `connect.sid=${sessionid}`,
				},
			})

			if (res.ok) {
				const data = await res.json()
				return data
			} else {
				console.error(`Failed to fetch associations. Status: ${res.status}`)
				return []
			}
		} catch (error) {
			console.error('Error fetching associations:', error)
			return []
		}
	}

	return {
		associations: await getAssociations(),
	}
}
