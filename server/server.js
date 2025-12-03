const { default: axios } = require('axios')
const express = require('express')
const http = require('http')
const app = express()
const WebSocket = require('ws')
const cors = require('cors')

/*

interface UserData {
    clientId: number,
    firstName: string,
    lastName: string
}


interface MessageType {
    clientId: number,
    user: string,
    date: Date,
    message: string,
    type: string
}
*/


const connectedClients = new Map(); //<number, UserData>
const connectedSockets = new Map(); //<number, ws>
const messageList = [] //MessageType[]
app.use(cors())
app.get("/user", async(req, res) => {
    const data = await axios.get("https://randomuser.me/api")
    const results = data.data.results[0]
    const firstName = results.name.first
    const lastName = results.name.last
    const picture = results.picture.thumbnail
    
    let randomClientId = Math.floor(Math.random() * 70) + 1;
    while (connectedClients.has(randomClientId)) {
      randomClientId = Math.floor(Math.random() * 70) + 1;
    }

    const currentUser = { clientId: randomClientId, firstName, lastName, picture}
    res.json({currentUser, messageList, connectedClients: [...connectedClients.values()]})
})

const server = http.createServer(app)

const wss = new WebSocket.Server({ 
  server
})



wss.on('connection', (ws, req) => {
    let socketId

    ws.on('message', (data) => {
      const req = JSON.parse(data)
      switch (req.type) {
        case "CLIENT_JOIN":
          const { clientId } = req.currentUser
          socketId = clientId
          connectedClients.set(socketId, req.currentUser)
          connectedSockets.set(socketId, ws)
          const dateObjJoin = new Date()
          messageList.push({
            clientId: req.currentUser.clientId,
            user: `${req.currentUser.firstName} ${req.currentUser.lastName}`,
            date: `${dateObjJoin.getMonth() + 1}/${dateObjJoin.getDate()} ${dateObjJoin.toLocaleTimeString('en-US', { hour12: true })}`,
            type: "join"
          })
          //Send the response back to joined socket
          ws.send(JSON.stringify({
            type: "CLIENT_JOIN",
            connectedClients: [...connectedClients.values()],
            messageList
          }));
          
          //Send the response to all sockets
          [...connectedSockets].forEach(([id, ws]) => {
            if (id !== clientId) {
              ws.send(JSON.stringify({
                type: "CLIENT_JOIN",
                connectedClients: [...connectedClients.values()],
                messageList
              }));
            }
          });

          return
        case "CLIENT_MESSAGE":
          const { message, currentUser } = req

          //Create the message and push to list
          const dateObj = new Date()
          messageList.push({
            clientId: currentUser.clientId,
            user: `${currentUser.firstName} ${currentUser.lastName}`,
            date: `${dateObj.getMonth() + 1}/${dateObj.getDate()} ${dateObj.toLocaleTimeString('en-US', { hour12: true })}`,
            message,
            type: "client"
          })

          //Send message back to current socket
          ws.send(JSON.stringify({
            type: "CLIENT_MESSAGE",
            messageList
          }));

          //Send the message back to all sockets
          [...connectedSockets].forEach(([id, ws]) => {
            if (id !== currentUser.clientId) {
              ws.send(JSON.stringify({
                type: "CLIENT_MESSAGE",
                connectedClients: [...connectedClients.values()],
                messageList
              }));
            }
          });
      }
    })

    ws.on('close', () => {
      const user = connectedClients.get(socketId)
      connectedClients.delete(socketId)
      connectedSockets.delete(socketId);
      //Set the leave message
      const dateObjJoin = new Date()
      messageList.push({
        clientId: user.clientId,
        user: `${user.firstName} ${user.lastName}`,
        date: `${dateObjJoin.getMonth() + 1}/${dateObjJoin.getDate()} ${dateObjJoin.toLocaleTimeString('en-US', { hour12: true })}`,
        type: "leave"
      });

      //Send the leave message to every client
      [...connectedSockets].forEach(([id, ws]) => {
            if (id !== user.clientId) {
              console.log("send")
              ws.send(JSON.stringify({
                type: "CLIENT_LEAVE",
                connectedClients: [...connectedClients.values()],
                messageList
              }));
            }
      });
    })


})




server.listen(8080, () => {
  console.log("App running on port 8080");
});