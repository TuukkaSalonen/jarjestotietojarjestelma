/** @type {import('../$types').PageServerLoad} */
export const load = async ({ params, cookies }) => {
	const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'

	const getUsersOfAssociation = async () => {
		const sessionid = cookies.get('connect.sid')
		try {
			const res = await fetch(
				`http://backend:3000/api/${realmName}/associations/${params.id}/users`,
				{
					headers: {
						Cookie: `connect.sid=${sessionid}`,
					},
				},
			)
			if (res.ok) {
				const users = await res.json()
				return users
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
