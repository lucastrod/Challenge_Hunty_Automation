require('dotenv').config();
const { setWorldConstructor, setDefaultTimeout } = require('@cucumber/cucumber');
const config = require('./config');

// 60s default to absorb WhatsApp latency without per-step overrides
setDefaultTimeout(60000);

class CustomWorld {
  constructor({ attach, log, parameters }) {
    this.attach = attach;
    this.log = log;
    this.parameters = parameters;
    this.config = config;
    this.context = null;
    this.page = null;
    this.vacanciesPage = null;
    this.candidatesPage = null;
    this.candidateUniqueName = null;
  }
}

setWorldConstructor(CustomWorld);
