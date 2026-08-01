const workStream = require('./prompt/workStream01.json');
const axios = require('axios');

const host = 'http://localhost:8188';

const requestData = async (say) => {

    workStream.prompt[475].inputs.value = say;

    const ComfyReq = await axios.post(`${host}/prompt`, workStream);
    const Prompt_id = ComfyReq.data.prompt_id;

    // 2. 轮询等待完成
    let voiceUrl = '';
    let attempts = 0;
    const maxAttempts = 300; // 最多等5分钟

    while (attempts < maxAttempts) {
        await sleep(1000);

        try {
            const history = await axios.get(`${host}/history/${Prompt_id}`);
            const data = history.data[Prompt_id];

            if (data && data.status && data.status.status_str === 'success') {
                // 检查是否有音频输出
                if (data.outputs && data.outputs['466'] && data.outputs['466'].audio) {
                    voiceUrl = `${host}/view?filename=${data.outputs['466'].audio[0].filename}&type=temp`;
                    break; // 成功获取，跳出循环
                }
            }
        } catch (error) {
            console.error('轮询历史记录失败:', error.message);
        }

        attempts++;
    }

    if (!voiceUrl) {
        throw new Error('获取语音URL超时或失败');
    }

    return voiceUrl;
}

// 辅助函数
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = requestData;