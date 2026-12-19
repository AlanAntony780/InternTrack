const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');

const controller = require(
    '../controllers/applicationController'
);

router.use(auth);

router.post('/', controller.createApplication);
router.get('/', controller.getApplications);
router.put('/:id', controller.updateApplication);
router.delete('/:id', controller.deleteApplication);

module.exports = router;