
import requests
from django.conf import settings


def generate_answer(prompt, model=None, output_format=None):

    if model is None:
        model = settings.OLLAMA_MODEL

    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False
    }
    if output_format:
        payload["format"] = output_format

    try:
        response = requests.post(
            settings.OLLAMA_URL,
            json=payload,
            timeout=120
        )

        response.raise_for_status()

        result = response.json()

        return result["response"]

    except requests.exceptions.ConnectionError:
        raise Exception("Could not connect to Ollama.")

    except requests.exceptions.Timeout:
        raise Exception("Ollama request timed out.")

    except requests.exceptions.RequestException as error:
        raise Exception(f"Ollama API error: {error}")
