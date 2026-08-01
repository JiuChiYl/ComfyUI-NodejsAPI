const express = require('express');
const axios = require('axios');
const app = express();
const port = 3000;
const requestData = require('./Request_voice');

app.use(express.static('public'));

app.get('/voice', async (req, res) => {
    if (req.query.say == "" || req.query.say == undefined) {
        res.status(400).send("参数say不能为空");
        return;
    }
    const voiceUrl = await requestData(req.query.say);
    console.log(voiceUrl);


    // 输出语音
    const voice = await axios.get(voiceUrl, { responseType: 'arraybuffer' });
    res.type('audio/mpeg').send(voice.data);
    res.end();
});

app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});