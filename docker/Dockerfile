FROM debian:trixie-slim

LABEL maintainer="Axel Mueller <axel.mueller@avanux.de>"

ENV JAVA_OPTS="-Duser.language=de -Duser.country=DE"
ENV SAE_INSTALL_DIR=/opt/sae
ENV SAE_HOME=/opt/sae/data
ENV SAE_VERSION=@project.version@
ENV TZ=Europe/Berlin

EXPOSE 8080

RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends openjdk-25-jre-headless curl ca-certificates tzdata && \
    ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone && \
    rm -rf /var/lib/apt/lists/* && \
    java -version

RUN mkdir -p $SAE_INSTALL_DIR && \
    curl -f -o $SAE_INSTALL_DIR/logback-spring.xml -L https://github.com/camueller/SmartApplianceEnabler/raw/master/run/logback-spring.xml

COPY SmartApplianceEnabler-$SAE_VERSION.war $SAE_INSTALL_DIR/SmartApplianceEnabler-$SAE_VERSION.war

CMD java $JAVA_OPTS -Djava.awt.headless=true -Xmx256m -Dsae.home=$SAE_HOME -Dlogging.config=$SAE_INSTALL_DIR/logback-spring.xml -jar $SAE_INSTALL_DIR/SmartApplianceEnabler-$SAE_VERSION.war
