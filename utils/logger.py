import logging

logging.basicConfig(
    filename="logs/app.log",
    level=logging.INFO
)

logger = logging.getLogger(__name__)

logger.info("Logger is working!")