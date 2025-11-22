axios.defaults.baseURL = SERVER
const toast = new Notyf({
    position: { x: 'center', y: 'top' }
});

const logOut = () => {
    localStorage.clear()
    window.location.href = "/login";
}

window.onload = () => {
    showUserDetails()
    fetchFile()
    fetchImage()
}

const showUserDetails = async () => {
    const session = await getSession()
    let fullname = document.getElementById("fullname")
    let email = document.getElementById("email")
    fullname.innerHTML = session.fullname
    email.innerHTML = session.email
}

const getToken = () => {
    const options = {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`  //"It means: “The client presents a bearer token, and whoever bears (holds) it gets access.”
        }
    }
    return options
}

function toggleDrawer() {
    const drawer = document.getElementById("drawer")
    const size = drawer.style.right;
    if (size === "0px") {
        drawer.style.right = "-33.33%";
    }
    else {
        drawer.style.right = "0px";
    }
}

const getSize = (size) => {
    let mb = (size / 1000) / 1000
    return mb.toFixed(1)  //.toFixed(1) rounds the result to 1 decimal place and returns it as a string.
}

const uploadFiles = async (e) => {
    e.preventDefault()
    const uploadButton = document.getElementById("uploadButton")
    try {
        const form = e.target
        const formdata = new FormData(form)
        //Validating File Size
        const file = formdata.get('file')   //a File object representing the file the user selected.
        const size = getSize(file.size)
        if (size > 200)
            return toast.error("Max file size allowed 200 MB")
        const progress = document.getElementById("progress")
        const options = {
            onUploadProgress: (e) => {
                const loaded = e.loaded
                const total = e.total
                const percentageValue = Math.floor((loaded * 100) / total)
                progress.style.width = percentageValue + '%'
                progress.innerHTML = percentageValue + '%'
            },
            ...getToken()
        }
        uploadButton.disabled = true
        const { data } = await axios.post('/api/file', formdata, options)
        toast.success(`${data.filename} has been Uploaded`)
        fetchFile()
        progress.style.width = 0
        progress.innerHTML = ''
        form.reset()
        toggleDrawer()
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message)
    }
    finally {
        uploadButton.disabled = false
    }
}

const fetchFile = async () => {
    try {
        const { data } = await axios.get('/api/file', getToken())
        const table = document.getElementById('files-table')
        const notFoundUi = `
            <tr>
                <td colspan="5" class="text-center py-10">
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
        table.innerHTML = ""
        for (const file of data) { //byte->kilobyte-megabyte
            const ui = `<tr class="mt-2.5 border-b border-gray-200">
                <td class="pl-6 py-3 capitalize">${file.filename}</td>
                <td class="capitalize">${file.type.split('/')[0]}</td>
                <td>${getSize(file.size)} MB</td> 
                <td>${moment(file.createdAt).format('DD MMM YY hh:mm A')}</td>
                <td>
                    <div>
                        <button class="bg-rose-400 hover:bg-rose-600 px-2 py-1 rounded" onclick="deleteFile('${file._id}',this)">
                            <i class="ri-delete-bin-4-line text-xl text-white"></i>
                        </button>
                        <button class="bg-green-400 hover:bg-green-600 px-2 py-1 rounded" onclick="downloadFile('${file._id}','${file.filename}',this)">
                            <i class="ri-download-line text-xl text-white"></i>
                        </button>
                        <button class="bg-amber-400 hover:bg-amber-600 px-2 py-1 rounded" onclick="openModelForShare('${file._id}','${file.filename}')">
                            <i class="ri-share-line text-xl text-white"></i>
                        </button>
                    </div>
                </td>
            </tr>`
            table.innerHTML += ui
        }
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message)
    }
}

const deleteFile = async (id, element) => {
    try {
        element.innerHTML = `<i class="fa fa-spinner fa-spin text-xl text-white"></i>`
        element.disabled = true
        await axios.delete(`/api/file/${id}`, getToken())
        toast.success('File Deleted')
        fetchFile()
    } catch (error) {
        toast.error(error.message)
    }
    finally {
        element.innerHTML = '<i class="ri-delete-bin-4-line text-xl text-white"></i>'
        element.disabled = false
    }
}

const getType = (type) => {
    const ext = type.split('/').pop();
    if (ext === "x-msdownload")
        return "application/exe"
    if (ext === "x-msdos-program")
        return "application/exe"
    if (ext === "vnd.openxmlformats-officedocument.wordprocessingml.document")
        return "application/docx"
    return type
}

const downloadFile = async (id, filename, element) => {
    try {
        element.innerHTML = `<i class="fa fa-spinner fa-spin text-xl text-white"></i>`
        element.disabled = true
        const options = {
            responseType: 'blob',
            ...getToken()
        }
        const { data } = await axios.get(`/api/file/download/${id}`, options)
        const ext = getType(data.type)
        const format = ext.split('/').pop()
        console.log(ext)
        console.log(format)
        const url = URL.createObjectURL(data)
        const a = document.createElement("a")
        a.href = url
        a.download = `${filename}.${format}`
        a.click()
        a.remove()
    } catch (error) {
        if (error.response) {   //Error coming from the server
            const serverErr = await (error.response.data).text();    //Converting the Blog data to the Text
            const parseErr = JSON.parse(serverErr)
            toast.error(parseErr)
        }
        else {
            toast.error(error.message)
        }
    }
    finally {
        element.innerHTML = '<i class="ri-download-line text-xl text-white"></i>'
        element.disabled = false

    }
}

const openModelForShare = (id, filename) => {
    Swal.fire({
        showConfirmButton: false,
        html: `
        <form class="text-left flex flex-col gap-6" onsubmit="sendFile('${id}', event)">
            <h1 class="text-2xl font-semibold ">Email</h1>
            <input type="email" class="p-4 text-xl rounded" placeholder="example@email.com" name="email"/>
            <button id="send-button" class="bg-indigo-400 hover:bg-indigo-500 text-white w-fit px-3 py-2 rounded ">Send</button>
            <div>
                <span>Sending file: </span>
                <span class="text-green-400 capitalize">${filename}</span>
            </div>
        </form>
        `
    });
}

const sendFile = async (id, e) => {
    e.preventDefault();
    const form = e.target
    const sendButton = document.getElementById("send-button")
    try {

        sendButton.innerHTML = `<i class=" fa fa-spinner fa-spin mr-2"></i> Sending...`
        sendButton.disabled = true
        const email = form.elements.email.value.trim()
        const payload = {
            email: email,
            fileId: id
        }
        const { data } = await axios.post('/api/share', payload, getToken())
        toast.success(data.message)
    } catch (error) {
        toast.error(error.response ? error.response.data.message : error.message)
    }
    finally {
        form.reset()
        Swal.close()
        sendButton.innerHTML = "Send";
        sendButton.disabled = false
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