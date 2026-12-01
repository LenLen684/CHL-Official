const mongoose = require('mongoose');
const valUserSchema = require('../models/valorantUser');
const valGameSchema = require('../models/valorantGame');
require('dotenv').config()

//This file will take on the role of handling the league db connections

// mongoose.connect(process.env.CHL_DB_URI);
// mongoose.connection.on('error', console.error.bind(console, 'connection error:'));



// USERS DATA

const users = mongoose.model('ValUsers');


async function createUser(name, tag, puuid, region, level, title, card) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var user = await readUser(name, tag, puuid);
        if (user) {
            return {};
        } else {
            // console.log('new user before ', user)
            user = new users({
                name: name,
                tag: tag,
                puuid: puuid,
                region: region,
                level: parseInt(level, 10),
                title: title,
                card: card
            })
            user.save().catch((err) => {
                if (err) {
                    console.log('err');
                }
            });
        }
        return user;
    } finally {
        mongoose.disconnect()
    }
}

async function readUser(name, tag, puuid) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var foundUser = await users.findOne({
            $or: [
                { name: name, tag: tag },
                { puuid: puuid }
            ]
        }).exec().then((user) => {
            console.log("Found user: ", user)
            return user
        });

        return foundUser;
    } finally {
        mongoose.disconnect()
    }
}

//Little note: there's a chance, calling the user into a new var is a pass by value
async function updateUser(name, tag, puuid, level, title, card) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var user = await readUser(name, tag, puuid);
        // console.log('update user before update ', user)
        if (user) {
            user.name = name;
            user.tag = tag;
            user.level = parseInt(level, 10);
            user.title = title;
            user.card = card;
            await user.save().catch((err) => {
                if (err) {
                    console.log('err');
                }
            });
            // console.log('update user after update ', user)
        }
        return user;
    } finally {
        mongoose.disconnect()
    }
}

async function deleteUser(puuid) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var user = readUser("", "", puuid);
        if (user) {
            users.deleteOne({ puuid: puuid }, err => {
                if (err) console.error(err);
            })
        }
    } finally {
        mongoose.disconnect()
    }
}



// GAME DATA
var games = mongoose.model('ValGame');

async function createGame(gameID, gameData) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var game = await readGame(gameID);
        if (game) {
            return;
        } else {
            // console.log(gameData)
            game = new games(gameData)
            console.log(game)
            await game.save().catch((err) => {
                if (err) {
                    // console.log(err);
                    console.error(err);
                }
            })
        }

        return game;
    } finally {
        mongoose.disconnect()
    }
}

async function readGame(gameID) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var foundGame = await games.findOne({ match_id: gameID })
            .exec().then((game) => {
                // console.log("Found game: ", game)
                return game
            }).catch(() => { });
        return foundGame;
    } finally {
        mongoose.disconnect()
    }
}

async function readLastGameByName(name) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var foundGame = await games.findOne({ "players.name": name }).sort({ date: -1 })
            .exec().then((game) => {
                // console.log("Found game: ", game)
                return game
            }).catch(() => { });
        return foundGame;
    } finally {
        mongoose.disconnect()
    }
}

async function readLastCharacterPlayed(name, tag) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        console.log("Getting last character played")
        var foundGame = await games.findOne({ "players.name": name }).sort({ date: -1 }).select({
            _id: 0,
            outcome: 1,
            players: {
                $elemMatch: { name: name }
            }
        }).exec().then((game) => {
            console.log("Game found")
            return game
        });
        return foundGame;
    } finally {
        mongoose.disconnect()
    }
}

async function deleteGame(gameID) {
    try {
        mongoose.connect(process.env.CHL_DB_URI, {
            maxPoolSize: 1
        });
        mongoose.connection.on('error', console.error.bind(console, 'connection error:'));

        var game = readGame(gameID);
        if (game) {
            game.deleteOne({ match_id: gameID }, err => {
                if (err) console.err(err);
            })
        }
    } finally {
        mongoose.disconnect()
    }
}


module.exports = { createUser, readUser, updateUser, deleteUser, createGame, readGame, deleteGame, readLastGameByName, readLastCharacterPlayed }