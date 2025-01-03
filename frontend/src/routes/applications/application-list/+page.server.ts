import type { PageServerLoad } from './$types'

//export const load: PageServerLoad = async () => {
export async function load({ fetch, cookies }) {
	const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'
	const sessionid = cookies.get('connect.sid')

	const getApplications = async () => {
		try {
			const response = await fetch(`http://backend:3000/api/${realmName}/applications`, {
				method: 'GET',
				headers: {
					Cookie: `connect.sid=${sessionid}`,
					'Content-Type': 'application/json',
				},
				credentials: 'include',
			})
			const result = await response.json()
			return result
		} catch (error) {
			console.error('Error:', error)
			return []
		}
	}

	return {
		applications: getApplications(),
	}
}
