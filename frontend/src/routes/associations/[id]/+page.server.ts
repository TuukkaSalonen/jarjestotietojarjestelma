import { error } from '@sveltejs/kit'

const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'

/** @type {import('./$types').PageLoad} */
export async function load({ fetch, cookies, params }) {
	const getAssociation = async () => {
		const sessionid = cookies.get('connect.sid')
		try {
			const res = await fetch(`http://backend:3000/api/${realmName}/associations/${params.id}`, {
				headers: {
					Cookie: `connect.sid=${sessionid}`,
				},
			})

			if (!res.ok) {
				throw error(404, { message: 'Association not found' })
			}
			const data = await res.json()
			return data
		} catch (err) {
			throw error(404, { message: 'Association not found' })
		}
	}

	return {
		association: await getAssociation(),
	}
}
