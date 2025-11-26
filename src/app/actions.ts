'use server';

export async function sendMessageToWebhook(message: string) {
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    const testWebhookUrl = process.env.N8N_WEBHOOK_TEST_URL;

    if (!webhookUrl && !testWebhookUrl) {
        throw new Error('Webhook URLs are not defined');
    }

    // Helper function to send request
    const sendRequest = async (url: string) => {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ chatInput: message }),
        });

        if (!response.ok) {
            throw { status: response.status, statusText: response.statusText, url };
        }

        const text = await response.text();
        if (!text) return 'No response from AI agent.';

        try {
            const data = JSON.parse(text);
            return data.output || data.text || data.message || JSON.stringify(data);
        } catch (e) {
            return text;
        }
    };

    try {
        // 1. Try Production URL first
        if (webhookUrl) {
            try {
                return await sendRequest(webhookUrl);
            } catch (error: any) {
                // If 404 (Not Registered/Active), try Test URL
                if (error.status === 404 && testWebhookUrl) {
                    console.log('Production webhook 404, trying Test webhook...');
                    return await sendRequest(testWebhookUrl);
                }
                throw error; // Re-throw other errors
            }
        } else if (testWebhookUrl) {
            // If only Test URL exists
            return await sendRequest(testWebhookUrl);
        }
    } catch (error: any) {
        console.error('Error sending message to webhook:', error);
        if (error.status === 404) {
            return 'Webhook not registered. Please activate the workflow or click "Execute Workflow" in n8n.';
        }
        return 'Sorry, I encountered an error while processing your request.';
    }
}
