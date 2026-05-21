.PHONY: dev test seed mongo-up mongo-down install

VENV ?= .venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip
UVICORN := $(VENV)/bin/uvicorn
PYTEST := $(VENV)/bin/pytest

install:
	python3 -m venv $(VENV)
	$(PIP) install -r requirements.txt

mongo-up:
	docker compose up -d

mongo-down:
	docker compose down

seed:
	$(PYTHON) scripts/seed.py

dev:
	$(UVICORN) app.main:app --reload --host 0.0.0.0 --port 8000

test:
	$(PYTEST) -q
