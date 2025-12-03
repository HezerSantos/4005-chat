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

//Storing the client info
const connectedClients = new Map(); //<number, UserData>

//Storing the sockets
const connectedSockets = new Map(); //<number, ws>

//Storing the messages
const messageList = [] //MessageType[]

//CORS
app.use(cors())

//Get the initial data
app.get("/user", async(req, res) => {

    //Fetch from the api
    const data = await axios.get("https://randomuser.me/api")
    const results = data.data.results[0]
    const firstName = results.name.first
    const lastName = results.name.last
    const picture = results.picture.thumbnail
    
    //Assignment asked for random number 1-70
    let randomClientId = Math.floor(Math.random() * 70) + 1;

    //Keep generating if it already exists
    while (connectedClients.has(randomClientId)) {
      randomClientId = Math.floor(Math.random() * 70) + 1;
    }

    const currentUser = { clientId: randomClientId, firstName, lastName, picture}

    //Send the initial data for when a user joins
    res.json({currentUser, messageList, connectedClients: [...connectedClients.values()]})
})

//Wrap express so it can do websockets
const server = http.createServer(app)

//Create the websocket server
const wss = new WebSocket.Server({ 
  server
})


//Event listener for connecting
wss.on('connection', (ws, req) => {
    //Closure id
    let socketId

    //Listener for on message using case and switch
    ws.on('message', (data) => {
      const req = JSON.parse(data) //Parse the data
      switch (req.type) {
        //Initial join
        case "CLIENT_JOIN":
          const { clientId } = req.currentUser
          socketId = clientId
          connectedClients.set(socketId, req.currentUser) //Set the connected clients for client side
          connectedSockets.set(socketId, ws) //Set sockets to iterate over and send info to client

          //create a date object
          const dateObjJoin = new Date()
          //create the join message with correct details
          messageList.push({
            clientId: req.currentUser.clientId,
            user: `${req.currentUser.firstName} ${req.currentUser.lastName}`,
            date: `${dateObjJoin.getMonth() + 1}/${dateObjJoin.getDate()} ${dateObjJoin.toLocaleTimeString('en-US', { hour12: true })}`,
            type: "join"
          })

          //Send the updated messageList back to sender socket
          ws.send(JSON.stringify({
            type: "CLIENT_JOIN",
            connectedClients: [...connectedClients.values()],
            messageList
          }));
          
          //Send the updated messageList to all sockets but sender socket
          [...connectedSockets].forEach(([id, ws]) => {
            if (id !== clientId) {
              ws.send(JSON.stringify({
                type: "CLIENT_JOIN",
                connectedClients: [...connectedClients.values()],
                messageList
              }));
            }
          });

          break
        //Case when client sends a message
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

          //Send updated message back to current socket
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

    //Listener when socket closes (browser refresh or leave button)
    ws.on('close', () => {
      //Keep the user in memory to store later
      const user = connectedClients.get(socketId)

      connectedClients.delete(socketId); //Delete the entry but user is still in memory
      connectedSockets.delete(socketId); //Delete the entry but user is still in memory

      //Set the leave message with the kept user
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