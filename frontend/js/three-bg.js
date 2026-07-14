// 3D Scroll-Based Background Animation using Three.js
// Renders subtle rotating wireframe shapes in neon green to match the hacker theme.
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  // Scene setup
  const scene = new THREE.Scene();
  
  // Camera
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 30;

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true, // transparent background so CSS color shows through
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Particle/Mesh container
  const shapesGroup = new THREE.Group();
  scene.add(shapesGroup);

  // Materials & Geometries
  const material = new THREE.MeshBasicMaterial({
    color: 0x00ff41, // Neon Green
    wireframe: true,
    transparent: true,
    opacity: 0.08 // very subtle so it does not distract or reduce readability
  });

  const geometries = [
    new THREE.IcosahedronGeometry(2, 0),
    new THREE.OctahedronGeometry(1.5, 0),
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.ConeGeometry(1.5, 2.5, 4)
  ];

  // Spawn random shapes
  const shapesCount = window.innerWidth < 768 ? 12 : 25;
  const shapes = [];

  for (let i = 0; i < shapesCount; i++) {
    const geom = geometries[Math.floor(Math.random() * geometries.length)];
    const mesh = new THREE.Mesh(geom, material);

    // Random positioning
    mesh.position.x = (Math.random() - 0.5) * 50;
    mesh.position.y = (Math.random() - 0.5) * 40;
    mesh.position.z = (Math.random() - 0.5) * 30;

    // Random initial rotation
    mesh.rotation.x = Math.random() * Math.PI;
    mesh.rotation.y = Math.random() * Math.PI;

    // Random rotation speeds
    mesh.userData = {
      rotSpeedX: (Math.random() - 0.5) * 0.005,
      rotSpeedY: (Math.random() - 0.5) * 0.005,
      baseX: mesh.position.x,
      baseY: mesh.position.y,
      parallaxFactor: 0.1 + Math.random() * 0.3
    };

    shapesGroup.add(mesh);
    shapes.push(mesh);
  }

  // Add a subtle grid floor at the bottom
  const gridHelper = new THREE.GridHelper(80, 20, 0x00ff41, 0x002202);
  gridHelper.position.y = -18;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.08;
  scene.add(gridHelper);

  // Handle Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  // Handle Scroll (Parallax animation trigger)
  let scrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
  });

  // Animation Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // Slow constant rotation of the entire scene group
    shapesGroup.rotation.y = elapsedTime * 0.02;

    // Rotate individual meshes and apply scroll-based parallax
    shapes.forEach((mesh) => {
      mesh.rotation.x += mesh.userData.rotSpeedX;
      mesh.rotation.y += mesh.userData.rotSpeedY;

      // Parallax adjustment
      // Calculate target Y position offset based on current scroll position
      const scrollOffset = scrollY * mesh.userData.parallaxFactor * 0.05;
      mesh.position.y = mesh.userData.baseY + scrollOffset;
    });

    // Animate grid helper slightly on scroll too
    gridHelper.position.z = -18 + (scrollY * 0.02) % 4;

    renderer.render(scene, camera);
  }

  animate();
})();
