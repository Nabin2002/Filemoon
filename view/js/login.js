axios.defaults.baseURL = SERVER

const toast = new Notyf({
    position: { x: 'center', y: 'top' }
});

window.onload = () => {
    checkSession()
}

const checkSession = async () => {
    const session = await getSession()
    if (session)
        location.href = '/dashboard'
}

const login = async (e) => {
    e.preventDefault();
    try {
        const form = e.target;
        const element = form.elements;
        const payload = {
            email: element.email.value,
            password: element.password.value
        };
        const response = await axios.post('/api/login', payload);
        toast.success(response.data.message || "Login Successful");
        localStorage.setItem("authToken", response.data.token)
        setTimeout(() => {
            location.href = "/dashboard";
        }, 1000);
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message || "Login failed");
    }
};
