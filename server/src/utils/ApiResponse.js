class ApiResponse {
  constructor(data = null, message = 'Success') {
    this.success = true;
    this.data = data;
    this.message = message;
  }
}

module.exports = ApiResponse;
