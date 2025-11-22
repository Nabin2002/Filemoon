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

window.onload = async () => {
    fetchImage();
    showUserDetails();
    fetchRecentFile();
    fetchRecentShared();
    fetchFileReports();
};

const showUserDetails = async () => {
    const session = await getSession()
    let fullname = document.getElementById("fullname")
    let email = document.getElementById("email")
    fullname.innerHTML = session.fullname
    email.innerHTML = session.email
}

const fetchRecentFile = async () => {
    try {
        const { data } = await axios.get('api/file?limit=4', getToken())
        const box = document.getElementById("latest-upload-box")
        for (let item of data) {
            const sizeInMB = (item.size / (1000 * 1000)).toFixed(1)
            const ui = `
                 <div class="flex justify-between items-start">
                    <div>
                        <h1 class="font-medium text-zinc-500 capitalize">${item.filename}</h1>
                        <small class="text-gray-500 text-sm">${sizeInMB} MB</small>
                    </div>
                    <p class="text-gray-600 text-sm">${moment(item.createdAt).format('DD MMM YY hh:mm A')}</p>
                </div>
            `
            box.innerHTML += ui
        }
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message)
    }
}

const fetchRecentShared = async () => {
    try {
        const { data } = await axios.get('/api/share?limit=4', getToken())
        const box = document.getElementById('recent-shared-box')
        for (let item of data) {
            const sizeInMB = (item.file.size / (1000 * 1000)).toFixed(1)
            const ui = `
             <div class="flex justify-between items-start">
                <div>
                    <h1 class="font-medium text-zinc-500 capitalize ">${item.file.filename}</h1>
                    <small class="text-gray-500 text-sm">${sizeInMB} MB</small>
                </div>
                <p class="text-gray-600 text-sm"> ${item.receiverEmail}</p>
            </div>
            `
            box.innerHTML += ui
        }
    } catch (error) {
        toast.error(error.response ? error.response.data.response : error.message)
    }
}

const fetchFileReports = async () => {
    try {
        const { data } = await axios.get('/api/dashboard', getToken())
        const reportCard = document.getElementById('report-card')
        for (let item of data) {
            const type = item._id;                // not item._id
            const totalFiles = item.totalFiles;    // not item.total
            const ui = `
                <div class=" bg-white rounded-lg shadow-lg hover:shadow-xl h-40 flex justify-center items-center flex-col relative overflow-hidden">
                    <h1 class="text-xl font-semibold text-gray-600 capitalize">${type}</h1>
                    <p class="text-4xl font-bold">${totalFiles}</p>
                    <div class=" flex items-center justify-center h-[100px] w-[100px] rounded-full absolute top-7 -left-6"
                        style="background-image: linear-gradient(120deg, #f093fb 0%, #f5576c 100%);">
                        <i class="ri-live-line text-4xl font-bold text-white"></i>
                    </div>
                </div>
            `
            reportCard.innerHTML += ui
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
            pic.src = url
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
