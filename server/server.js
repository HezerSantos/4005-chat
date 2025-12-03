const { default: axios } = require('axios')
const express = require('express')
const http = require('http')
const app = express()
const WebSocket = require('ws')
const cors = require('cors')

/*

interface UserData {
    id: uuid,
    firstName: string,
    lastName: string
}


interface MessageMType {
    clientId: number,
    date: Date,
    message: string,
    type: string
}
*/


const connectedClients = new Map() //<number, UserData>
const messageList = [] //MessageType[]
app.use(cors())
app.get("/user", async(req, res) => {
    const data = await axios.get("https://randomuser.me/api")
    const results = data.data.results[0]
    const firstName = results.name.first
    const lastName = results.name.last
    const picture = results.picture.thumbnail
    
    const currentUser = { firstName, lastName, picture}
    res.json({currentUser, messageList, connectedClients})
})

const server = http.createServer(app)

const wss = new WebSocket.Server({ 
  server
})



wss.on('connection', (ws, req) => {
    const socket = ws

})

server.listen(8080, () => {
  console.log("App running on port 8080");
});