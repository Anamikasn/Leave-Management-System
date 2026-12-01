
// const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN;
// const CLIENT_ID = process.env.AUTH0_MANAGEMENT_CLIENT_ID;
// const CLIENT_SECRET = process.env.AUTH0_MANAGEMENT_CLIENT_SECRET;

// let cachedToken = null;
// let tokenExpiresAt = 0;

// async function getManagementToken() {
//     if (cachedToken && Date.now() < tokenExpiresAt) {
//         return cachedToken;
//     }

//     const response = await fetch(
//         `https://${AUTH0_DOMAIN}/oauth/token`,
//         {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json"
//             },
//             body: JSON.stringify({
//                 grant_type: "client_credentials",
//                 client_id: CLIENT_ID,
//                 client_secret: CLIENT_SECRET,
//                 audience: `https://${AUTH0_DOMAIN}/api/v2/`
//             })
//         }
//     );

//     const data = await response.json();

//     if (!response.ok) {
//         throw new Error(data.error_description || "Unable to obtain Auth0 Management API token");
//     }

//     cachedToken = data.access_token;
//     tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;

//     return cachedToken;
// }

// export async function createAuth0User({ name, email, password }) {
//     const token = await getManagementToken();

//     const response = await fetch(
//         `https://${AUTH0_DOMAIN}/api/v2/users`,
//         {
//             method: "POST",
//             headers: {
//                 "Authorization": `Bearer ${token}`,
//                 "Content-Type": "application/json"
//             },
//             body: JSON.stringify({
//                 connection: process.env.AUTH0_DATABASE_CONNECTION,
//                 email,
//                 password,
//                 name,
//                 email_verified: false
//             })
//         }
//     );

//     const data = await response.json();

//     if (!response.ok) {
//         throw new Error(data.message || "Failed to create Auth0 user");
//     }

//     return data;
// }




const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");

let cachedToken = null;
let tokenExpiresAt = 0;

async function getManagementToken() {
    if (cachedToken && Date.now() < tokenExpiresAt) {
        return cachedToken;
    }

    const response = await fetch(`https://${AUTH0_DOMAIN}/oauth/token`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            grant_type: "client_credentials",
            client_id: process.env.AUTH0_M2M_CLIENT_ID,
            client_secret: process.env.AUTH0_M2M_CLIENT_SECRET,
            audience: `https://${AUTH0_DOMAIN}/api/v2/`
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error_description || "Failed to get Auth0 Management API token");
    }

    cachedToken = data.access_token;
    tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;

    return cachedToken;
}

async function managementRequest(path, options = {}) {
    const token = await getManagementToken();

    const response = await fetch(`https://${AUTH0_DOMAIN}/api/v2${path}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = response.status === 204 ? null : await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(
            data?.message || `Auth0 request failed (${response.status})`
        );
        error.status = response.status;
        throw error;
    }

    return data;
}

export async function createAuth0User({ name, email, password }) {
    return managementRequest("/users", {
        method: "POST",
        body: JSON.stringify({
            connection: process.env.AUTH0_DB_CONNECTION,
            email,
            password,
            name,
            email_verified: false
        })
    });
}

export async function deleteAuth0User(userId) {
    return managementRequest(`/users/${encodeURIComponent(userId)}`, {
        method: "DELETE"
    });
}

export async function createPasswordSetupTicket(userId) {
    const result = await managementRequest("/tickets/password-change", {
        method: "POST",
        body: JSON.stringify({
            user_id: userId,
            ttl_sec: 86400,
            result_url: process.env.AUTH0_PASSWORD_SETUP_RESULT_URL
        })
    });

    return result.ticket;
}
