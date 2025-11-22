axios.defaults.baseURL = SERVER;
const toast = new Notyf({
    position: { x: 'center', y: 'top' }
});

const logOut = () => {
    localStorage.clear()
    window.location.href = "/login";
}

const getToken = () => {
    const options = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`
        }
    }
    return options
}

window.onload = () => {
    showUserDetails()
    fetchHistory()
    fetchImage()
}

const showUserDetails = async () => {
    const session = await getSession()
    let fullname = document.getElementById("fullname")
    let email = document.getElementById("email")
    fullname.innerHTML = session.fullname
    email.innerHTML = session.email
}

const fetchHistory = async () => {
    try {
        const { data } = await axios.get('/api/share', getToken())
        const notFoundUi = `
            <tr>
                <td colspan="3" class="text-center py-10">
                    <div class="flex flex-col items-center justify-center text-gray-500">
                    <!-- Icon -->
                    <svg xmlns="http://www.w3.org/2000/svg" 
                        fill="none" viewBox="0 0 24 24" stroke-width="1.5" 
                        stroke="currentColor" class="w-12 h-12 mb-3 text-gray-400">
                        <path stroke-linecap="round" stroke-linejoin="round" 
                            d="M3 7h18M3 12h18M3 17h18" />
                    </svg>
                    
                    <!-- Text -->
                    <p class="text-lg font-medium">No Data Available</p>
                    <p class="text-sm text-gray-400">Try again later or add new entries</p>
                    </div>
                </td>
            </tr>
        `

        if (data.length === 0) {
            table.innerHTML = notFoundUi
            return
        }
        for (let item of data) {
            const table = document.getElementById('table')
            const ui = `
                <tr class="mt-2.5 border-b border-gray-200">
                    <td class="pl-6 py-3 capitalize">${item.file.filename}</td>
                    <td>${item.receiverEmail}</td>
                    <td>${moment(item.createdAt).format('DD MMM YY hh:mm A')}</td>
                </tr>
            `
            table.innerHTML += ui
        }
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message)
    }
}

const uploadImage = () => {
    try {
        const input = document.createElement('input')
        input.type = "file"
        input.accept = "image/*"
        input.click()
        input.onchange = async () => {
            const file = input.files[0]
            const formData = new FormData()
            formData.append('picture', file)
            await axios.post('/api/profile-pic', formData, getToken())
            const url = URL.createObjectURL(file)
            pic.scr = url
        }
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message)

    }
}

const fetchImage = async () => {
    const pic = document.getElementById('pic')
    try {
        const options = {
            responseType: 'blob',
            ...getToken()
        }
        const { data } = await axios.get("/api/profile-pic", options)
        const url = URL.createObjectURL(data)
        pic.src = url
    } catch (error) {
        if (!error.response)
            return toast.error(error.message)
        const err = await (error.response.data).text()
        const { message } = JSON.parse(err)
        toast.error(message)
    }
}