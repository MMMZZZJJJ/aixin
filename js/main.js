var container;
var camera, scene, projector, renderer;
var PI2 = Math.PI * 2;
var mouse = { x: 0, y: 0 }, INTERSECTED;
var radius = 560;
var theta = 0;
var particles = [];

var programFill = function (context) {
  context.beginPath();
  context.arc(0, 0, 1, 0, PI2, true);
  context.closePath();
  context.fill();
};

var programStroke = function (context) {
  context.lineWidth = 0.05;
  context.beginPath();
  context.arc(0, 0, 1, 0, PI2, true);
  context.closePath();
  context.stroke();
};

initScene();
setupEntrance();
animate();

function initScene() {
  container = document.getElementById("bgc");
  container.style.position = "fixed";
  container.style.inset = "0";
  container.style.zIndex = "0";

  camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 1, 10000);
  camera.position.set(0, 220, 500);
  scene = new THREE.Scene();

  var palette = [0xd19f87, 0xe9d8c6, 0x8d5367, 0xc58975, 0xf2ebe2];

  for (var i = 0; i < 120; i++) {
    var particle = new THREE.Particle(
      new THREE.ParticleCanvasMaterial({
        color: palette[Math.floor(Math.random() * palette.length)],
        program: programStroke
      })
    );
    particle.position.x = Math.random() * 900 - 450;
    particle.position.y = Math.random() * 700 - 350;
    particle.position.z = Math.random() * 900 - 450;
    particle.scale.x = particle.scale.y = Math.random() * 10 + 8;
    particle.drift = Math.random() * 0.6 + 0.2;
    scene.add(particle);
    particles.push(particle);
  }

  projector = new THREE.Projector();
  renderer = new THREE.CanvasRenderer({ alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  document.addEventListener("mousemove", onDocumentMouseMove, false);
  window.addEventListener("resize", onWindowResize, false);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onDocumentMouseMove(event) {
  event.preventDefault();
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function animate() {
  requestAnimationFrame(animate);
  renderScene();
}

function renderScene() {
  theta += 0.12;
  camera.position.x = radius * Math.sin(theta * Math.PI / 360);
  camera.position.y = 160 + radius * 0.08 * Math.sin(theta * Math.PI / 360);
  camera.position.z = radius * Math.cos(theta * Math.PI / 360);
  camera.lookAt(scene.position);
  camera.updateMatrixWorld();

  for (var i = 0; i < particles.length; i++) {
    particles[i].position.y += Math.sin(theta / 20 + i) * 0.05 * particles[i].drift;
  }

  var vector = new THREE.Vector3(mouse.x, mouse.y, 0.5);
  projector.unprojectVector(vector, camera);
  var ray = new THREE.Ray(camera.position, vector.subSelf(camera.position).normalize());
  var intersects = ray.intersectObjects(scene.children);

  if (intersects.length > 0) {
    if (INTERSECTED != intersects[0].object) {
      if (INTERSECTED) {
        INTERSECTED.material.program = programStroke;
      }
      INTERSECTED = intersects[0].object;
      INTERSECTED.material.program = programFill;
    }
  } else {
    if (INTERSECTED) {
      INTERSECTED.material.program = programStroke;
    }
    INTERSECTED = null;
  }

  renderer.render(scene, camera);
}

function setupEntrance() {
  var enterButton = document.getElementById("enter-button");
  var codeNode = document.getElementById("code");
  var introLayer = document.getElementById("intro-layer");

  Element.prototype.typewriter = function () {
    var target = this;
    var fullText = target.innerHTML;
    var index = 0;
    target.innerHTML = "";

    var timer = setInterval(function () {
      var current = fullText.substr(index, 1);
      if (current === "<") {
        index = fullText.indexOf(">", index) + 1;
      } else {
        index++;
      }
      target.innerHTML = fullText.substring(0, index) + (index & 1 ? "_" : "");
      if (index >= fullText.length) {
        clearInterval(timer);
        target.innerHTML = fullText;
      }
    }, 62);

    return this;
  };

  enterButton.addEventListener("click", function () {
    document.body.classList.add("is-entered");
    introLayer.classList.add("is-hidden");
    setTimeout(function () {
      codeNode.typewriter();
    }, 580);
  });
}
