const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'

/** @type {import('./$types').PageLoad} */
export async function load({ fetch, cookies }) {
	const getUsersOfAssociation = async () => {
		const sessionid = cookies.get('connect.sid')
		try {
			const res = await fetch(`http://backend:3000/api/${realmName}/users/current`, {
				credentials: 'include',
				headers: {
					'Content-Type': 'application/json',
					Cookie: `connect.sid=${sessionid}`,
				},
			})

			if (res.ok) {
				const user = await res.json()
				const res2 = await fetch(
					`http://backend:3000/api/${realmName}/associations/${user.association.id}/users`,
					{
						headers: {
							Cookie: `connect.sid=${sessionid}`,
						},
					},
				)
				if (res2.ok) {
					const users = await res2.json()
					return users
				} else {
					console.error(`Error retrieving users with status: ${res2.status}`)
					return []
				}
			} else {
				console.error(`Error retrieving users with status: ${res.status}`)
				return []
			}
		} catch (error) {
			console.error('Error retrieving users:', error)
			return []
		}
	}

	return {
		users: getUsersOfAssociation(),
	}
}
