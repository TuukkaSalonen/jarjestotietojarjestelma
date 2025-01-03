import { writable } from 'svelte/store'

interface User {
	id: string
	createdTimestamp: number
	username: string
	enabled: boolean
	totp: boolean
	emailVerified: boolean
	firstName: string
	lastName: string
	email: string
	disableableCredentialTypes: string[]
	requiredActions: string[]
	notBefore: number
	access: {
		manageGroupMembership: boolean
		view: boolean
		mapRoles: boolean
		impersonate: boolean
		manage: boolean
	}
	association: {
		id: number
		name: string
	}
	roles: string[]
}

interface UserResponse {
	loading: boolean
	isAuthenticated: boolean
	user: User | null
}

function createAuthStore() {
	const { subscribe, set } = writable<UserResponse>({
		loading: true,
		isAuthenticated: false,
		user: null,
	})

	async function checkAuthStatus() {
		try {
			const response = await fetch(`http://localhost:3000/api/jtj_dev_keycloak/users/current`, {
				credentials: 'include',
				headers: {
					'Content-Type': 'application/json',
				},
			})

			const user = await response.json()

			if (response.ok && Object.keys(user).length !== 0) {
				console.log('User authenticated:', user)
				set({ loading: false, isAuthenticated: true, user })
			} else {
				console.log('No current user found.')
				set({ loading: false, isAuthenticated: false, user: null })
			}
		} catch (error) {
			console.error('Error fetching user data:', error)
			set({ loading: false, isAuthenticated: false, user: null })
		}
	}

	async function login() {
		window.location.href = 'http://localhost:3000/auth/jtj_dev_keycloak'
	}

	async function logout() {
		window.location.href = 'http://localhost:3000/auth/jtj_dev_keycloak/logout'
		set({ loading: false, isAuthenticated: false, user: null })
	}

	return {
		subscribe,
		login,
		logout,
		checkAuthStatus,
	}
}

export const auth = createAuthStore()
