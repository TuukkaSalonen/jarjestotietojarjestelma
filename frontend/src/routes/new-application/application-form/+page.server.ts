const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'
let sessionid: any

export async function load({ cookies }) {
	sessionid = cookies.get('connect.sid')
}

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request }) => {
		const formData = await request.formData()
		const data = {
			application_name: formData.get('name'),
			free_word: formData.get('free_word'),
			files: formData.get('files'[0]),
		}

		let association_id: any

		try {
			const response = await fetch(`http://backend:3000/api/${realmName}/users/current`, {
				credentials: 'include',
				headers: {
					Cookie: `connect.sid=${sessionid}`,
					'Content-Type': 'application/json',
				},
			})

			const user = await response.json()
			association_id = user.association.id
		} catch (error) {
			console.error('Error fetching user data:', error)
		}

		try {
			const response = await fetch(
				`http://backend:3000/api/${realmName}/applications/association/${association_id}`,
				{
					method: 'POST',
					headers: {
						Cookie: `connect.sid=${sessionid}`,
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(data),
				},
			)
			console.log('response', response)
			if (response.status === 204) {
				return { success: true }
			} else {
				return { success: false }
			}
		} catch (error) {
			console.error('Error:', error)
			return { success: false }
		}
	},
}
