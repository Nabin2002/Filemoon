axios.defaults.baseURL = SERVER

const toast = new Notyf({
    position: { x: 'center', y: 'top' }
});

const signup = async (e) => {
    e.preventDefault()
    try {
        const form = e.target;
        const element = form.elements;
        const payload = {
            fullname: element.fullname.value,
            mobile: element.mobile.value,
            email: element.email.value,
            password: element.password.value
        }

        const response = await axios.post('/api/signup', payload);
        form.reset()
        toast.success(`${response.data.message} - Redirecting to Login Page`);
        setTimeout(() => {
            location.href = "/login"
        }, 1000);
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message);
    }
}