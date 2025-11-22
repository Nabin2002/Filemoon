axios.defaults.baseURL = SERVER

const getSession = async () => {
    try {
        const session = localStorage.getItem("authToken")
        if (!session) {
            if (window.location.pathname !== "/login") {
                location.href = "/login";
            }
            return null;
        }
        const payload = {
            token: session
        }
        const { data } = await axios.post("/api/token/verify", payload)        
        return data
    } catch (error) {
        localStorage.clear()
        location.href="/login"
    }
}




