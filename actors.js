// Articulated characters. All model coordinates face right with the ground at y=0.
const DinoRig=(()=>{
  const {cos,sin,PI,hypot}=Math
  // Body plan, skin, accent, size, signature motion, head ornament.
  const models=[
    'rex 79c448 31864a 113 roar ridge',
    'horn 54ade9 2562ba 110 ram trike',
    'plate f49a37 ec4c27 109 tail plates',
    'long ad89de 7352be 107 stomp spots',
    'swift 39bfd1 1764b2 86 leap plume',
    'armor d99547 8b5635 108 tail club',
    'snout eb5939 ffaa23 108 wave sail',
    'duck f2be55 e45d39 103 roar tube',
    'rex e98a3a aa3729 104 roar brows',
    'swift b97a47 814631 84 dash stripe',
    'graze 99bf51 428553 97 stomp spots',
    'swift e87536 893e2a 96 dash stripe',
    'swift f9b447 b55c27 76 leap spots',
    'swift a66ad1 7438a6 94 dash crest',
    'graze 6cbe96 247c65 90 leap stripe',
    'swift 4faedf f54f4a 96 dash crest',
    'rex 82ad73 b44c32 96 ram nose',
    'swift 9ac741 318641 74 leap stripe',
    'long 41b6af 157e87 98 tail spots',
    'long 729acd 3a619b 106 stomp stripe',
    'long eaa641 b1622c 100 stomp spots',
    'long 80b966 448748 109 wave stripe',
    'plate f5c740 df6227 99 tail spikes',
    'bird ea8132 b63e23 78 leap plume',
    'rex e98a39 943724 105 leap ridge',
    'plate 7fbb59 d7713c 96 tail plates',
    'rex 996ac8 5c3b8c 98 dash stripe',
    'rex d55f42 863727 102 ram bull',
    'rex 6598c2 374a7e 115 roar stripe',
    'bird f0ba59 9f5328 101 slash claws',
    'duck 61be7e 258064 102 slash thumb',
    'swift ed9b42 b95124 93 ram dome',
    'horn ef8280 c8324e 101 ram styra',
    'bird 50b9d8 e94947 84 tail crest',
    'bird 587ccc 303363 78 leap wings',
    'bird e7b56d 975542 93 dash plume',
    'rex 459ca8 206073 111 roar brow',
    'snout 91b556 476731 103 wave stripe',
    'swift eb8b43 b63c29 91 leap plume',
    'duck 71ba80 d66039 106 roar stripe',
    'horn dcb56e 9c673d 85 ram frill',
    'swift eab148 c86527 82 tail beak',
    'long 93a8c2 526387 111 stomp spots',
    'long 76b956 e8682c 98 tail spine',
    'rex 9475c6 634392 105 leap plume',
    'swift 39da4d c655cd 90 slash plume',
    'swift eadd43 8ac04b 79 slash plume',
    'swift 4241f2 4b78aa 90 slash plume',
    'swift d0347d d23c31 81 leap plume',
    'swift a44ce0 7a9d4a 82 slash plume',
    'swift 672bc1 91a44a 80 slash plume',
    'swift 3fd059 ad2dad 78 dash plume',
    'swift cabe5c 395bad 79 leap plume',
    'swift 49bf8c 2ec33b 79 dash plume',
    'swift e969da 954963 80 dash plume',
    'swift f4916f 2ba2ac 90 leap plume',
    'swift c157ad 7a3596 89 dash plume',
    'swift 7ce56e 682683 84 leap plume',
    'swift 39cf34 227e51 86 leap plume',
    'swift 7469da aaa14a 83 slash plume',
    'swift 4ac9ae 3b8d54 86 slash plume',
    'bird d143bb 8032a6 86 dash wings',
    'bird 7ddd4d 5d3784 80 slash wings',
    'bird f276b2 308a4e 94 dash wings',
    'bird 63c64d 9fc850 85 dash wings',
    'bird d0ce5c 2640a8 83 leap wings',
    'bird a4bf46 312bc8 89 leap wings',
    'bird 9a64d0 88ac3e 93 dash wings',
    'bird 4c4ed6 9c8a41 94 leap wings',
    'bird ac69e4 3d32d6 82 dash wings',
    'bird 51b693 9c4875 84 slash wings',
    'rex 65e3a5 5ac45c 104 leap ridge',
    'rex 4ddd6b 9e489c 109 ram ridge',
    'rex e845b8 9245a3 102 roar ridge',
    'rex 8f46c0 7e2c72 109 roar ridge',
    'rex b4c156 9d752e 99 leap ridge',
    'rex 5c36e3 2f4fa9 108 leap ridge',
    'rex f7754f d4b54c 103 roar ridge',
    'rex cb4d8d 309751 110 leap ridge',
    'rex 4a6dc2 8569da 104 leap ridge',
    'rex 546cea 6f46b0 111 roar ridge',
    'rex cfcd64 6eb32e 109 roar ridge',
    'rex 6a42ef 8e40a4 112 ram ridge',
    'rex ce633f a38d37 99 ram ridge',
    'swift d65ec9 892146 79 dash stripe',
    'swift a140d0 5339c2 77 dash stripe',
    'swift 5267c4 643fa9 87 slash crest',
    'swift 6bed49 a863d5 82 leap crest',
    'swift bc61e5 6048be 91 dash stripe',
    'swift 47f480 38a597 79 leap stripe',
    'swift 36d5e2 49ca96 84 dash stripe',
    'swift 7759c3 b5c248 90 slash stripe',
    'swift d5b365 728534 87 leap stripe',
    'swift 41a5c2 475c9e 90 dash stripe',
    'swift d84787 32b163 82 dash stripe',
    'snout dd5ac8 2b9129 98 roar stripe',
    'snout 7051b8 4158c5 98 wave stripe',
    'snout 7cd92f 6f31dc 103 roar sail',
    'snout cb62e0 613ca6 96 roar stripe',
    'snout 28b978 349faa 94 roar stripe',
    'snout 4157d2 86682c 94 roar stripe',
    'rex 4fbc35 30894e 101 roar brows',
    'rex cbaa52 748c31 110 ram sail',
    'rex a056c1 71b332 108 ram brows',
    'rex dbc24d 4669a7 100 leap brows',
    'rex 69c644 839b34 99 ram sail',
    'rex d34a6a 83366d 104 roar brows',
    'rex de6180 d28565 100 ram brows',
    'rex c059dd 7a57cd 101 leap brow',
    'rex e9a431 9e483a 112 leap brow',
    'rex 4079dd 6351b2 110 roar brow',
    'rex d063c0 a054c6 111 leap brow',
    'rex c97b5e 29767f 103 leap brow',
    'rex c15982 912b84 103 roar brow',
    'rex b06ae7 5046c7 112 roar brow',
    'rex 4f8dec 4534ad 107 leap brow',
    'rex f357bb 8c444b 102 ram brow',
    'rex 8bd95a 7944be 102 leap brow',
    'rex 4a73be 654fc8 110 leap stripe',
    'rex bc3ae8 992679 102 ram stripe',
    'rex efe766 a05e27 111 leap stripe',
    'rex 4ae7e0 446b91 105 ram stripe',
    'rex c93a30 b43469 112 leap stripe',
    'rex ee52dc a12651 112 roar stripe',
    'rex 83cb3b 764bd1 112 ram stripe',
    'rex 4135b8 7d4a9a 112 ram stripe',
    'rex cb8a53 983033 102 leap stripe',
    'rex 31c768 34958c 106 roar stripe',
    'rex e040ac 2e903c 111 ram stripe',
    'rex 5bd450 55d48f 108 roar stripe',
    'rex a7bf50 b79941 111 leap stripe',
    'rex 3df5e5 d1365f 99 leap stripe',
    'rex abc145 a0823e 107 ram stripe',
    'rex 3cb934 40a570 102 roar stripe',
    'rex f05a51 298d81 112 ram stripe',
    'rex 52d44a 8833a2 101 leap crest',
    'rex 35c4a2 28ae4e 101 roar crest',
    'swift 54e6be 52d672 87 dash spots',
    'swift d45771 62d9aa 84 dash spots',
    'swift 9554d1 852b80 80 leap spots',
    'swift 673ecb 3d58cc 80 leap spots',
    'swift beb750 2d458f 88 leap spots',
    'swift 32dfba 822046 80 dash spots',
    'swift adb93e 468b1f 90 slash spots',
    'swift b632b5 3cad25 89 slash spots',
    'swift 3db9c1 4b6da0 79 slash spots',
    'swift c7372b db4a85 91 leap spots',
    'swift ed9e45 2e91c6 91 leap spots',
    'swift f6a246 8d2520 77 dash spots',
    'swift 4446be 8046b5 77 leap spots',
    'swift 3c5fde b49058 81 slash spots',
    'swift e6cc3e d97f4a 79 leap spots',
    'swift d6f540 ab8632 84 dash spots',
    'swift b5e234 625abc 82 dash plume',
    'swift 9aee4e 4edd57 86 slash plume',
    'swift f1625b c99140 91 leap spots',
    'swift bc4787 2cb651 87 slash spots',
    'swift f63acf a94760 86 dash plume',
    'swift be725c 897536 91 slash spots',
    'swift 8162ce 384789 85 slash spots',
    'bird f150cd 7c3949 88 dash plume',
    'bird 8743d3 ac50ab 93 slash plume',
    'bird 93ec5c 77822e 80 leap plume',
    'bird ed4f82 954785 82 slash plume',
    'bird 3dc1c6 b24252 89 leap plume',
    'bird 695bb9 89872c 94 slash plume',
    'bird f0677b 9b5d34 82 leap plume',
    'bird 57c05b 71297e 94 slash plume',
    'bird 47e679 29887a 81 leap plume',
    'bird 5fdfdc 4f82b9 84 dash plume',
    'bird e54398 58b975 83 dash plume',
    'bird a0f66d b8cb4a 94 slash claws',
    'bird cd36a7 702088 89 slash claws',
    'bird 4fecb4 86325f 88 slash claws',
    'bird 742ebb b958b5 85 slash claws',
    'bird d3542e 42b8be 81 slash claws',
    'bird 446de4 277a97 90 slash claws',
    'bird 549ce4 2e7b7c 91 slash claws',
    'bird 729eea 5540b5 82 slash claws',
    'bird 55d33e 43c976 80 slash claws',
    'bird e43fa4 b24a51 80 leap crest',
    'bird 5d7bd5 816239 90 slash crest',
    'bird b65df1 a0d25b 86 slash crest',
    'bird 65b6e9 3ca69c 80 leap crest',
    'bird 2bc930 279465 80 slash crest',
    'bird edac5c 336888 90 leap crest',
    'bird dcce5b d38e5e 84 slash crest',
    'bird 64d5a7 3aadbe 90 dash crest',
    'bird 32ba6e 319997 92 leap crest',
    'bird e556af ce515b 88 leap crest',
    'bird 2ecc61 c258b2 88 dash crest',
    'bird 59b7ef 4dd9ca 88 leap crest',
    'bird e138d5 2a861f 83 dash crest',
    'bird 444cbc 3272a9 90 leap crest',
    'bird ad59c7 669842 94 leap crest',
    'bird 4d52dc 877840 93 slash crest',
    'bird d43187 973498 89 leap crest',
    'bird 47c2d1 cf2d38 93 leap plume',
    'bird 4ce274 228975 81 leap plume',
    'bird 8e6fe4 a5af3b 83 leap plume',
    'bird 4f97b7 944338 88 leap plume',
    'bird d33179 d7574a 88 slash plume',
    'bird de6433 c6415b 91 slash plume',
    'bird c45b44 cb577a 94 slash plume',
    'bird d1598c 2d7b4c 93 dash plume',
    'bird eadb3c 834c23 89 slash plume',
    'fly 3fbd5f 62b64a 85 leap bat',
    'fly 5fe491 2e8981 99 dash bat',
    'bird f69c71 c2ae2f 94 slash plume',
    'bird 4897dd ae6243 94 leap plume',
    'bird 5c40d2 923ab2 81 leap plume',
    'bird 37d0be 9b3f5b 84 dash plume',
    'bird e932df 66338b 84 slash plume',
    'bird 3c37bd d8bf2f 80 slash plume',
    'graze 3dc485 1f7e86 97 tail spots',
    'graze 3bb76a 428d88 91 dash spots',
    'graze 765acf d2d963 94 stomp spots',
    'graze 2bcc6b 44beb6 98 dash spots',
    'graze 79e74d 804fab 101 dash spots',
    'graze 5ad041 662a87 95 dash spots',
    'graze bcf45e 8b8025 103 tail spots',
    'graze ce3e59 3a8b6d 92 stomp spots',
    'graze 61c97e 3b887a 98 stomp stripe',
    'graze c2605e ce9349 94 stomp stripe',
    'graze 5275d3 5d3bbc 96 dash stripe',
    'graze 4dba6e 7b1f71 100 stomp stripe',
    'graze 63e234 3a9853 103 stomp stripe',
    'graze 39eda4 972869 95 tail stripe',
    'graze 4af4ea bd516b 98 stomp stripe',
    'graze cbe634 927231 96 tail stripe',
    'graze a2c35c 418735 92 stomp stripe',
    'graze 45da8f 5bbec1 101 dash stripe',
    'graze eb995f d2424b 102 stomp stripe',
    'graze 9fdb4f 2b8728 91 stomp stripe',
    'graze 9ac830 81753b 89 dash stripe',
    'graze ece94a 3c56c0 102 tail stripe',
    'graze 7b48b6 73902a 95 stomp stripe',
    'graze bd3dbb bd5181 96 stomp stripe',
    'graze 58c6be 47cf84 101 dash stripe',
    'graze ec5991 dd5dcc 103 dash stripe',
    'graze 52a7e4 8b3c23 98 dash stripe',
    'long 37e93c 70af3c 109 wave spots',
    'long c946b2 8929b3 110 stomp spots',
    'long 3b74d2 bc743a 100 wave spots',
    'long 7a4cb5 8a3f8c 105 tail spots',
    'long 77cb37 724cae 105 stomp spots',
    'long 41de82 60d058 102 stomp spots',
    'long 94f53f 734eb6 101 stomp spots',
    'long e08d47 cdcd37 105 stomp spots',
    'long 89c14a 52dd54 101 stomp spots',
    'long 5bea6a 29b081 112 tail spots',
    'long 52d3ac 40aacb 100 wave spots',
    'long 4f4db8 1f4a7d 105 tail spots',
    'long eabe5f bb573d 102 wave spots',
    'long f56653 db6690 108 tail club',
    'long e23a3b 3ed6b9 113 stomp spots',
    'long ec734d 84263c 105 stomp spots',
    'long 78ca56 829446 110 wave spots',
    'long f055aa ce40d3 100 wave spots',
    'long 3838ba 6b309d 113 tail spots',
    'long 52cc58 5d9e2d 101 wave spots',
    'long 33ee92 ad468b 111 stomp spots',
    'long 50c8b9 d93164 106 tail spots',
    'long e79446 bb4949 110 wave spots',
    'long c08345 396d86 105 wave spots',
    'long 98bc2f 9f8c48 102 wave spots',
    'long e2e965 ae7e3d 105 wave spots',
    'long cb48ed 56982d 111 wave spots',
    'long 5765c3 3880af 109 stomp stripe',
    'long 61b3ec 4b4f9c 106 wave stripe',
    'long 60eaea d53f5a 107 stomp stripe',
    'long c443dd 50357f 113 wave stripe',
    'long 5c5cbf 7329b3 103 tail stripe',
    'long 86c534 33b62f 103 tail stripe',
    'long d04cc2 8228b8 105 tail spine',
    'long c73bd5 54973c 111 stomp spine',
    'long 599ace c7552b 114 wave stripe',
    'long 33d3f2 4f74cc 100 tail stripe',
    'long 6ee1cd 8e244a 102 tail stripe',
    'long e3cc64 9fc659 103 tail stripe',
    'long f35af3 3a9d25 103 wave stripe',
    'long a7ef6f 8657d0 107 tail stripe',
    'long e4318b ae3d39 109 stomp stripe',
    'long a7ea59 84833a 107 tail stripe',
    'long cd3477 8d1f84 105 tail stripe',
    'long f4554a 52c7b9 108 wave stripe',
    'long 8f50dd d655d8 113 wave stripe',
    'long c83a3f dd4693 112 wave stripe',
    'long 5430b9 acb835 112 stomp stripe',
    'long 42c1d3 a6464b 106 wave stripe',
    'long 4ad64d bc4cd2 114 wave stripe',
    'long 9e36e6 786bdc 105 wave stripe',
    'long 6385e0 6f51bf 103 stomp stripe',
    'long 6de6ca 3ba559 103 tail stripe',
    'long 72c32b 7a48d8 105 tail stripe',
    'long a5c82b 423bd0 101 stomp stripe',
    'long 54d99a 9b447c 105 wave stripe',
    'long 32c438 77d130 102 stomp stripe',
    'long 5dbbc7 34b183 108 stomp stripe',
    'long b7682b 5aadc9 110 stomp stripe',
    'long 953fbc 4c2dc2 109 tail stripe',
    'long 51cb7b 3aad28 102 stomp stripe',
    'long dda94f af5849 109 wave stripe',
    'long a7c64e 463db0 100 stomp stripe',
    'long d05668 21966f 106 tail stripe',
    'long 9451c3 392cac 107 stomp stripe',
    'long 5dd2d2 d04860 111 stomp stripe',
    'plate d133bc af5472 93 tail plates',
    'plate 4173c3 865b3a 101 tail plates',
    'plate d4ec3f 2f35b7 97 tail spikes',
    'plate 8441bb 726bdb 98 tail plates',
    'plate b55ee7 3e27b9 93 stomp spikes',
    'plate 43f434 b460d1 101 tail spikes',
    'plate e55b6d d57d41 89 tail plates',
    'plate 4ee5a4 429f4b 92 tail plates',
    'plate 6c3fe2 9d4db0 93 tail plates',
    'plate a6ba4b 262684 102 tail plates',
    'armor 9e4fd6 78b026 106 tail club',
    'armor 62e7c1 288b3f 94 tail club',
    'armor 276eb9 824323 94 tail club',
    'armor 30ce94 4b8f9d 105 tail club',
    'armor e137ad 299a37 106 tail club',
    'armor 4bb85d 5bbda0 101 tail club',
    'armor bae159 4eb738 96 tail club',
    'armor 4ee96e 58a73b 99 tail club',
    'armor 41c160 de3bd4 103 tail club',
    'armor d03d8e 9a479d 95 tail club',
    'armor 4ea2e3 2d8b87 106 tail club',
    'armor cc58d7 ba2f7b 105 stomp spots',
    'armor 5f5ee4 1f5086 101 tail spots',
    'armor 30b7c3 338665 96 stomp spots',
    'armor f06fdd 702297 108 ram spots',
    'armor cf8b3a 356783 103 ram spots',
    'armor 52cea3 2c9a3f 96 ram spots',
    'armor 72aceb 2b787b 100 ram spots',
    'armor 334cbc 4795bd 102 stomp spots',
    'armor 6eec4f 23a751 94 stomp spots',
    'armor 742dd0 b4db42 102 ram spots',
    'armor e69941 4c9bc7 100 tail spots',
    'armor 6dc0ef 7d2e1c 104 stomp spots',
    'armor 38e09e 55ca64 97 tail spots',
    'armor 99c74c 3f2e86 106 ram spots',
    'armor 3aef81 b13c98 95 tail spots',
    'armor ea3fcc 8032a3 98 ram spots',
    'armor 56eb5c 8f349e 101 stomp spots',
    'armor 33ddec d85d68 108 ram spots',
    'armor 37dd5b 80d163 105 stomp spots',
    'armor 5679c0 3a717e 99 ram spots',
    'horn 9cee5c 3c7b43 98 stomp frill',
    'horn 3ec7cf bd4957 97 stomp styra',
    'horn 5496ea 6a5edc 101 stomp styra',
    'horn de6a40 83763f 97 ram frill',
    'horn a233ed c845b6 96 stomp styra',
    'horn 3432c9 7b6e2c 104 stomp styra',
    'horn 31c27a 5dd960 102 ram styra',
    'horn f2de74 9bc655 105 stomp styra',
    'horn c8845b 9f962c 96 stomp styra',
    'horn f7729a 96277e 100 stomp styra',
    'horn 7dc445 5c29b1 97 ram styra',
    'horn ccc430 2f4ba7 103 stomp styra',
    'horn 57d137 76982d 104 stomp styra',
    'horn e23d61 d58763 106 ram frill',
    'horn c4a23c c65a31 93 ram trike',
    'horn d35080 36d27d 100 stomp trike',
    'horn cfae54 d26a48 97 ram trike',
    'horn 63f6aa 30dd31 96 stomp trike',
    'horn 6b6df7 8030c9 100 ram trike',
    'horn 6093f4 3fc1dd 106 ram trike',
    'horn bd594c 3a8c86 100 ram trike',
    'horn 38c839 729e4a 93 stomp trike',
    'horn 6d5be1 3b6dce 100 stomp trike',
    'horn dd56bb d55b74 99 ram trike',
    'horn 61c77b 5ad934 96 stomp trike',
    'horn 38b7a2 48b46e 105 ram trike',
    'horn c9553f d75780 105 stomp frill',
    'horn 5ececa 3caa71 92 stomp frill',
    'horn 6d4dce be57d9 98 stomp frill',
    'horn 53b1b8 3da479 106 ram frill',
    'horn df39b9 2cb433 99 stomp frill',
    'horn 5833bd 445baf 94 ram frill',
    'horn 6b8ee0 3593ae 100 ram frill',
    'horn 2ab6a8 4a7fa9 99 stomp frill',
    'horn 71d2f6 40519a 92 ram frill',
    'horn a2e446 3c297b 106 ram frill',
    'horn d44b69 429976 106 ram frill',
    'horn 5341f4 65367f 105 ram frill',
    'swift d05b93 7b2a77 78 ram dome',
    'swift ca863c 919737 77 ram dome',
    'swift d1ba49 8e502e 88 ram dome',
    'swift a1f743 2ba42e 77 ram dome',
    'swift 7ede4f 9db33e 83 ram dome',
    'swift 61bf4f 38a462 82 ram dome',
    'duck 9c5ae5 7ea325 91 stomp crest',
    'duck 4f96eb a1623f 103 roar crest',
    'duck 4bc1a2 af547c 97 roar crest',
    'duck f1363f b9732f 103 dash crest',
    'duck abf24a 4ec949 89 roar tube',
    'duck b9387c ad49ad 100 roar crest',
    'duck d7c752 82b837 91 roar crest',
    'duck 49f58b 30a524 98 roar tube',
    'duck e86756 b0496e 96 roar crest',
    'duck 6457bc 9d2fd4 99 roar crest',
    'duck 4dea90 3b8885 97 roar stripe',
    'duck 913dd2 a6de4e 96 dash stripe',
    'duck b9f377 2ea12f 95 roar stripe',
    'duck d1a530 789134 91 stomp stripe',
    'duck 86bb3c 351d82 90 dash stripe',
    'duck e78e4d 82272d 94 stomp stripe',
    'duck 2fd88a 833567 96 dash stripe',
    'duck b6bf44 805820 93 dash stripe',
    'duck 554bd0 aa9f4a 90 roar stripe',
    'duck 4379e7 6b4fd5 90 roar stripe',
    'duck f03ccb 41c345 100 stomp stripe',
    'duck 6ce56e af35c6 93 roar stripe',
    'duck cde259 5c5fbf 89 dash stripe',
    'duck c79d3c 9b523e 95 stomp stripe',
    'duck ba51ee b9389e 89 roar thumb',
    'duck 39db5f 2fa288 92 dash thumb',
    'duck 33d35c 9b4b96 97 roar thumb',
    'duck d5416b b2569c 100 roar sail',
    'duck eea066 bdb956 100 dash thumb',
    'duck 58da6e 48ddb2 94 stomp thumb',
    'duck 5349da 7b2baf 103 dash thumb',
    'duck 60e455 2f7d53 90 dash thumb',
    'duck e65fb1 b429c1 93 stomp thumb',
    'duck 64cd9e 28ae32 99 dash thumb',
    'duck eb707c 7c1b53 89 roar thumb',
    'duck 2a6dc0 3fb1b9 89 stomp thumb',
    'swift 4b9bd2 1b2181 82 leap beak',
    'swift f25f5f 2fa38e 82 dash beak',
    'swift d5cd66 4966b8 80 slash beak',
    'swift ee58e6 4bb43c 79 slash beak',
    'swift e9d76a 70a123 86 dash beak',
    'swift 9565f7 6575cf 85 dash beak',
    'swift c24236 a4844f 84 leap beak',
    'swift 7441bf aac450 91 dash beak',
    'swift 7f33b8 dd5dcf 80 slash beak',
    'swift ef3ebc 308e3a 81 leap beak',
    'swift f6c138 4c8dd9 77 slash beak',
    'swift dec539 355698 86 slash beak',
    'swift 3bbca0 bf4f7c 77 dash beak',
    'swift 88bf4a 3dcc3e 87 dash beak',
    'swift 34e835 962bad 83 slash beak',
    'swift 41c0ae 2e8ac6 77 dash beak',
    'swift 51c1aa d2437a 80 slash beak',
    'fly bf7729 3a6b84 96 dash lance',
    'fly 76f6a9 288d20 92 leap spear',
    'fly 63cea3 b4558c 92 wave lance',
    'fly 30b785 3fab4f 96 wave kite',
    'fly 2e2ccd 468ad9 98 dash kite',
    'fly d1ee56 997f40 94 leap fan',
    'fly 4eecc5 ce2f73 98 dash fan',
    'fly 874ad6 3038d5 91 leap lance',
    'fly 34f3b3 287386 85 dash lance',
    'fly ea7b6d 3ecdc3 86 dash spear',
    'fly 543ec4 344c7e 87 leap spear',
    'fly 64dc82 a7389f 89 dash fan',
    'fly b4eb49 a19339 87 dash kite',
    'fly 62b7cf c94741 92 dash kite',
    'fly 5aeb46 2cbe6a 85 dash bat',
    'fly cfb94e a7d558 85 wave bat',
    'fly 51cd7e 559d4c 89 wave lance',
    'fly f2758e c86837 90 wave lance',
    'fly 47c386 3f8641 98 dash lance',
    'fly cbae61 d4643f 86 wave fork',
    'fly 8e6be1 a331b9 99 wave kite',
    'fly 685bbf c4bc2a 85 wave kite',
    'fly 32c43e 4cbf94 97 dash kite',
    'fly f7ad3f 1d557d 86 leap lance',
    'fly 89cc51 7545c7 85 leap fan',
    'fly b833ac 6a328f 94 wave kite',
    'fly 3fc993 357d3e 92 dash spear',
    'sea 75ddf2 a34344 101 tail stripe',
    'sea 43a6de 2ccab6 90 wave stripe',
    'sea b5538f 24933b 91 tail stripe',
    'sea b9d353 c19932 100 ram stripe',
    'sea c149bc 70ce61 96 ram stripe',
    'sea e1f24d 76d641 91 wave stripe',
    'sea 9dd35a 898625 91 ram stripe',
    'sea 7acb4a 37d552 96 tail stripe',
    'sea d9ee64 484bb5 98 tail stripe',
    'plesio b84765 43ba85 100 wave spots',
    'plesio 7483f1 8255c1 98 wave spots',
    'plesio f4364d 40947b 100 wave spots',
    'plesio da50de 924bdb 91 wave spots',
    'plesio 6ce596 59bbb0 96 roar spots',
    'plesio 6099c5 7d3b25 100 wave spots',
    'plesio 596ebe 1c6586 89 roar spots',
    'plio 69ea7a 329172 92 dash stripe',
    'plio 45bbba 3c7ac2 97 dash stripe',
    'plio ee44ad 954249 99 wave stripe',
    'plio 416ab5 3e96a7 94 wave stripe',
    'fish b15ed2 9e4588 94 dash fin',
    'fish d4573a 802842 90 dash fin',
    'fish f3ea6f 3a4e8a 93 wave fin',
    'fish 42dd37 40c881 86 dash fin',
    'fish bf5d45 912443 94 tail fin',
    'fish 34ccca 2d75c6 90 wave fin',
    'fish 704dbc 753280 95 tail fin',
    'fish 61d85e 974aaa 94 dash fin'
  ].map((row,id)=>{
    const [type,skin,accent,size,special,crest]=row.split(' ')
    const tint=(hex,p)=>'#'+hex.match(/../g).map(n=>Math.round(p<0?parseInt(n,16)*(1+p):parseInt(n,16)*(1-p)+p*255).toString(16).padStart(2,'0')).join('')
    const quad=['horn','plate','armor','long'].includes(type)
    const reach={horn:205,plate:171,armor:180,long:157,rex:185,swift:176,duck:163,graze:155,bird:155,snout:211,fly:204,sea:206,fish:211,plio:206,plesio:204}[type]
    return {id,type,crest,quad,size:size/100,special,reach,base:'#'+skin,hi:tint(skin,.48),dark:tint(skin,-.32),shade:tint(skin,-.49),ink:tint(skin,-.69),accent:'#'+accent,ah:tint(accent,.36),ad:tint(accent,-.42)}
  })
  let c,m
  const paths=new Map()
  const cream='#ffebb0',tooth='#fff8dc'
  function draw(p,fill,stroke=m.ink,w=3.6){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke&&w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function shape(s,...style){
    if(!paths.has(s)) paths.set(s,new Path2D(s))
    draw(paths.get(s),...style)
  }
  function oval(x,y,w,h,fill,stroke=null,line=3,angle=0){
    const p=new Path2D()
    p.ellipse(x,y,w,h,angle,0,PI*2)
    draw(p,fill,stroke,line)
  }
  function grad(a,b,...stops){
    const g=c.createLinearGradient(0,a,0,b)
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col))
    return g
  }
  function skin(a,b){return grad(a,b,m.hi,m.base,m.base,m.dark)}
  function at(x,y,angle=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)}
  function end(){c.restore()}
  function horn(x,y,angle,sz,color=tooth){
    at(x,y,angle,sz)
    shape('M-10 2 Q-6 -29 6 -44 Q5 -22 11 2 Q0 10 -10 2Z',grad(-37,3,color,color,'#d5a668'),m.ink,2.8)
    end()
  }
  // Plant the feet first, then solve a two-link joint toward each ankle.
  function leg(x,y,footX,footY,front,far,wide,lean){
    const r=wide?22:17,ankle=footY-r-3
    const dx=footX-x,dy=ankle-y
    const l=hypot(dx,dy)||1
    const bend=Math.sqrt(Math.max(16,(wide?53:59)**2-l*l*.25))*(front?-.49:wide?.4:.89)
    const kx=x+dx*.5+dy/l*bend,ky=y+dy*.5-dx/l*bend
    const p=new Path2D()
    p.moveTo(x,y)
    p.quadraticCurveTo(kx*1.5-(x+footX)*.25,ky*1.5-(y+ankle)*.25,footX,ankle)
    const col=far?m.shade:m.base
    draw(p,null,m.ink,r*2+5)
    draw(p,null,far?m.shade:grad(y,footY,m.base,m.base,m.dark),r*2-2)
    if(!front){
      at(x,y,Math.atan2(y-ky,x-kx)+PI/2)
      oval(0,9,wide?29:32,wide?38:45,far?col:skin(-22,57),m.ink,3)
      if(!far){
        oval(-9,0,6,10,m.dark,null,0,-.37)
        oval(-3,15,4,5,m.dark)
        oval(4,-8,8,3,'#ffffff55')
      }
      end()
    }
    at(footX,footY,lean)
    shape('M-17 -21 Q-20 -3 -13 -1 Q6 2 31 -1 Q37 -14 15 -16 L14 -22',far?col:grad(-23,0,m.base,m.dark),m.ink,3)
    for(let i=0;i<3;i++) {
      at(5+i*10,-1,0,.84-i*.045)
      shape('M-3 0 Q-1 -20 11 -1Z',far?'#ceb986':tooth,m.ink,2.2)
      end()
    }
    end()
  }
  function arm(far,angle,flap){
    const wing=m.type==='bird'&&m.crest!=='claws'
    const scale=m.type==='rex'?.72:1
    at(far?54:37,far?-3:4,angle+(far?-.29:.16),scale)
    if(wing){
      c.rotate(-flap*1.7)
      shape('M0 -12 Q-32 -20 -90 -3 Q-77 7 -56 8 Q-77 19 -85 28 Q-65 31 -39 22 L-59 43 Q-21 40 7 8Z',grad(-15,38,m.hi,m.accent,m.ad))
      shape('M6 -12 Q-28 -17 -60 -2 Q-47 4 -30 1 L-40 13 Q-6 11 10 4',m.base)
    }else{
      shape('M-9 -6 Q-19 31 5 38 L35 40 Q51 34 34 23 L13 18 L12 -4',far?m.shade:skin(-8,41),m.ink,3.5)
      for(let i=0;i<3;i++){
        at(29+9*i,32-i*3,-.4,m.crest==='claws'?1.8:m.crest==='thumb'&&i===2?1.36:.73)
        shape('M-3 0 Q-2 14 9 20 Q6 9 8 -1Z',tooth,m.ink,2.2)
        end()
      }
    }
    end()
  }
  function tail(bob,sweep,base){
    const len=(m.type==='long'?262:m.type==='horn'?162:223)+(m.id<45?0:(m.id%7-3)*7)
    const ty=-8+bob*19-sweep*28
    const p=new Path2D()
    p.moveTo(-39,-44)
    p.bezierCurveTo(-114,-44+base,-154,ty+42,-len,ty)
    p.bezierCurveTo(-len+24,ty+42,-127,76+base,-28,38)
    p.closePath()
    draw(p,skin(-37,65))
    c.save()
    c.clip(p)
    for(let i=0;i<5;i++){
      at(-98-25*i,-36+i*6+ty*i*.18,-.22,1-i*.08)
      shape('M-11 -25 L14 -22 Q16 7 5 43 Q-6 20 -11 -25',m.dark,null)
      end()
    }
    end()
    if(m.crest==='club'){
      at(-len+14,ty+9,.22)
      oval(0,0,40,28,grad(-24,26,m.ah,m.accent,m.ad),m.ink,4)
      for(let i=-1;i<=1;i++)oval(21*i,-9+3*Math.abs(i),9,8,m.ah,m.ad,2)
      end()
    }
    if(m.type==='plate'||m.crest==='beak') {
      for(let i=0;i<4;i++) horn(-len+18+i*13,ty+9+i*2,(i%2?-.3:-1.25),m.crest==='beak'?.45:1,m.crest==='beak'?m.accent:tooth)
    }
    if(m.type==='bird'||m.crest==='plume'){
      at(-len+32,ty+15,.18)
      shape('M32 6 Q-31 -28 -60 -15 L-42 0 L-58 6 Q-28 20 32 6Z',grad(-13,14,m.ah,m.accent,m.ad),m.ink,2.8)
      end()
    }
  }
  function back(){
    if(m.crest==='sail'){
      shape('M-130 -12 Q-102 -119 -54 -121 Q11 -127 61 -43Z',grad(-120,-13,m.ah,m.accent,m.base))
      for(let i=-2;i<=2;i++){
        at(-30,-31,i*.36)
        shape('M-13 0 L0 -81 L10 0',m.dark,null)
        end()
      }
    }
    if(m.type==='plate'){
      for(let i=0;i<8;i++){
        const k=(i-4.5)/4
        at(-158+i*32,-54+k*k*41,k*.7,1.09-.43*k*k)
        if(m.crest==='spikes')horn(0,0,-.5,1.5,m.ah)
        else{
          shape('M-20 8 Q-40 -27 -3 -65 Q7 -73 26 -29 L19 9Z',grad(-62,4,m.ah,m.accent,m.ad))
          shape('M-10 -11 L-4 -53 L0 -16 L11 -35 L6 -8Z','#ffde826e',null)
        }
        end()
      }
    }
    if(m.type==='armor'){
      for(let i=-3;i<=3;i++)horn(i*25,-60+i*i*3.5,i*.2,.69)
    }
  }
  function torso() {
    const p='M-97 -21 C-83 -81 38 -86 79 -38 C117 7 71 59 21 60 Q-82 68 -97 -21Z'
    shape(p,skin(-80,60))
    c.save()
    c.clip(paths.get(p))
    shape('M-82 11 Q25 60 87 -23 L100 80 L-74 76Z',grad(19,66,cream,'#dfaf6c'),null)
    if(m.type==='armor'){
      shape('M-111 -74 L89 -82 L95 -13 Q1 10 -102 -5Z',grad(-66,0,m.ah,m.ad),m.ink,3)
      for(let j=0;j<2;j++)for(let i=-3;i<=2;i++){
        oval(i*30+j*13,-47+j*27+i*i,13,11,m.ah,m.ad,3)
      }
    }else if(m.id>=45){
      const count=4+m.id%4
      for(let i=0;i<count;i++){
        at(-82+(i+.5)*158/count,-48+Math.pow(i/count-.5,2)*72,.13*sin(i+m.id))
        const mark=m.id%5
        if(mark===0)oval(0,13,11,14,m.ah,m.ad,4)
        if(mark===1)shape('M-14 -34 L-1 26 L11 -35Z',m.accent,null)
        if(mark===2)shape('M-14 1 L-1 22 L13 1 L0 -22Z',m.accent,null)
        if(mark===3)shape('M-13 -25 Q-16 3 1 31 Q-4 4 14 -25',m.dark,null)
        if(mark===4)oval(0,8,9,12,m.accent)
        oval(7,31,4,5,m.dark)
        oval(-4,37,3,4,m.hi)
        end()
      }
    }else for(let i=-2;i<=2;i++){
      at(i*28-8,-66+i*i*4,-i*.11,1)
      if(m.crest!=='spots')shape('M-14 -13 Q-13 19 0 32 Q12 18 12 -16Z',m.dark,null)
      oval(0,22,7,8,m.dark)
      oval(11,35,4,4,m.dark)
      oval(5,43,3,3,m.hi)
      end()
    }
    end()
    shape('M-74 -46 Q-47 -73 -4 -66',null,'#fff5ae88',4)
  }
  function headgear() {
    const {type,crest}=m
    if(type==='horn') {
      at(-16,0,-.37)
      oval(-22,-26,52,78,grad(-100,35,m.ah,m.accent,m.ad),m.ink,5)
      oval(-19,-24,37,60,m.base,m.ad,3)
      for(let i=0;i<8;i++){
        const a=-2.05+i*.34
        const x=-22+48*sin(a),y=-26-74*cos(a)
        horn(x,y,a,crest==='styra'?1.07:.46)
        oval(-22+32*sin(a),-26-48*cos(a),6,12,m.hi,null,0,a)
      }
      end()
      if(crest==='trike')horn(28,-57,1.04,1.8)
    }
    if(crest==='dome')oval(2,-49,53,36,grad(-89,-25,'#ffffe5','#eac891'),m.ink,4)
    if(crest==='tube')shape('M25 -53 Q-33 -117 -125 -78 Q-140 -62 -117 -60 Q-47 -64 -22 -32Z',grad(-99,-41,m.ah,m.accent,m.ad))
    if(crest==='crest')shape('M-30 -43 Q-55 -105 3 -87 Q31 -113 50 -51Z',grad(-98,-43,m.ah,m.accent,m.ad))
    if(['plume','wings','claws'].includes(crest)){
      shape('M37 -43 Q-9 -105 -74 -65 L-43 -51 Q-79 -54 -93 -24 L-55 -28 L-79 1 L-23 -7Z',grad(-78,-2,m.ah,m.accent,m.ad))
    }
  }
  function eye(closed,angry,look=0){
    at(13,-28,0,1.04)
    if(closed)shape('M-14 2 Q0 -12 15 4',null,m.ink,5)
    else{
      oval(0,0,18,21,'#fffdf4',m.ink,3.5)
      at(0,look*3)
      oval(4,1,13,17,grad(-13,15,'#482534','#fbab23'),'#482734',2)
      oval(6,0,9,13,'#252033')
      oval(1,-7,5,5,'white')
      oval(10,6,2.3,2.3,'white')
      end()
    }
    at(0,-24,angry*.29-.09)
    shape('M-22 7 Q-14 -10 10 -5 L22 1',null,m.ink,5.5)
    end()
    end()
  }
  function head(jaw,closed,angry,look){
    const {type,crest}=m
    const teeth=['rex','snout','swift','sea','plio','plesio','fish'].includes(type)&&!['dome','beak'].includes(crest)
    const beak=['horn','bird','duck'].includes(type)||crest==='beak'
    headgear()
    at(3,3)
    // Mouth lining and tongue connect the two separately rotating jaws.
    const mouth=new Path2D()
    mouth.moveTo(0,3)
    mouth.lineTo(88,-7)
    mouth.quadraticCurveTo(75,12+24*jaw,70*cos(jaw*.69),16+64*jaw)
    mouth.lineTo(-8,15)
    draw(mouth,'#6d2336',m.ink,2)
    c.rotate(jaw*.68)
    oval(45,10,29,10,'#f67778')
    if(teeth)for(let i=0;i<5;i++){
      at(30+13*i,11,0,.63)
      shape('M-8 0 L0 -16 Q9 -5 8 2Z',tooth,m.ink,2)
      end()
    }
    shape('M-22 -3 Q26 14 98 4 Q98 36 32 35 Q-10 31 -22 -3Z',grad(6,37,'#fff8cb','#f3c776'))
    end()
    if(teeth) for(let i=0;i<6;i++){
      at(24+i*14,7+sin(i*.5)*3,0,.85+(i%2)*.22)
      shape('M-9 -5 Q-8 7 1 16 Q8 7 8 -5Z',tooth,m.ink,2.2)
      end()
    }
    shape('M-38 13 Q-64 -50 -9 -64 Q28 -73 48 -47 C86 -50 116 -45 111 -9 Q110 6 93 6 Q35 15 10 4 Q-3 2 -10 13',skin(-70,30))
    shape('M-37 1 Q-45 21 -13 28 Q5 29 9 4',grad(-1,35,m.base,m.dark),null)
    shape('M-1 8 Q6 0 15 5',null,m.ink,3.2)
    shape('M-34 -42 Q-14 -63 13 -58 M65 -40 Q86 -44 97 -33',null,'#fffce079',5)
    if(beak)shape('M66 -36 Q120 -44 112 17 Q94 -1 63 10 L75 -8Z',grad(-39,18,'#ffdf90','#de7e35'))
    if(crest==='nose'||crest==='styra'||crest==='trike') horn(83,-40,.51,crest==='styra'?1.59:.84)
    if(crest==='bull') horn(-15,-50,-.56,1.22,'#775140')
    if(crest==='trike') horn(-7,-49,.96,1.91)
    if(['brows','brow','ridge'].includes(crest)){
      shape('M-24 -48 L-34 -68 L-6 -56 L-8 -74 L26 -54Z',m.accent,m.ink,3)
    }
    eye(closed,angry,look)
    oval(91,-22,6,4,m.ink,null,0,.48)
    oval(50,-16,4,4,m.dark)
    oval(57,-24,2.5,2.5,m.dark)
    oval(41,-20,3,3,m.hi)
    oval(-15,-4,12,6,'#ffb27caa')
  }
  function neck(x,y){
    const long=m.type==='long', width=long?46:62
    if(m.crest==='spine')for(let i=0;i<6;i++)horn(15+i*7,-39-i*20,-.75,.89,m.ah)
    const line=new Path2D()
    line.moveTo(44,-9)
    line.bezierCurveTo(72,-18,x-(long?58:27),y,x,y)
    draw(line,null,m.ink,width+7)
    draw(line,null,m.base,width)
    const belly=new Path2D()
    belly.moveTo(48,14)
    belly.bezierCurveTo(79,-3,x-(long?43:13),y+width*.32,x,y+width*.31)
    draw(belly,null,cream,width*.29)
    if(long){
      for(let i=0;i<5;i++)oval(52+(x-85)*i*.17,-42+(y+65)*i*.2,5,7,m.dark)
    }
  }
  // Paired wings and flippers follow the same attack, recoil and turn poses as legs.
  function swimmer(p) {
    const {type,crest,id}=m
    const fly=type==='fly',long=type==='plesio',fish=type==='fish'
    const wave=p.time*(fly?6.5:4.1)/m.size+id
    const beat=sin(wave)*(.72+p.run*.42)+p.swing*.7
    const glide=sin(wave-.9)*(fly?15:8)
    at(p.attack*14-p.hit*15,(fly?-157:-134)+glide+p.crouch*16-p.lift*14,p.tilt+.042*cos(wave),.44+.56*Math.abs(cos(p.spin*PI)),1)
    function fins(far){
      if(fly){
        at(20,far?-15:12,(far?.24:-.17)+beat*.32,1,(far?-1:1)*(.85+.18*cos(wave-.4)))
        shape('M12 0 Q-31 44 -42 102 Q-127 121 -204 98 Q-108 75 -82 -9Z',grad(0,115,far?m.dark:m.base,m.ah,m.accent))
        shape('M7 0 Q-29 46 -42 102 L-195 99 M-42 102 L-63 6 M-42 102 L-126 78',null,m.ad,4)
        horn(-42,102,2.9,.48)
        end()
      }else for(const x of [-57,48]){
        at(x+ (far?24:0),far?4:20,(far?-.79:.08)+beat*(x>0?.29:-.23),x>0?1:.75,far?.82:1)
        shape('M-19 -6 Q-55 32 -63 102 Q-13 83 16 12 Q19 -10 -4 -13',grad(-15,90,far?m.dark:m.hi,m.base,m.ad))
        shape('M-12 8 Q-22 39 -48 77',null,m.hi,4)
        end()
      }
    }
    fins(true)
    at(-54,0,sin(wave-1.1)*(.16+.11*p.run)-.12*p.attack)
    if(!fly){
      if(!long&&type!=='plio')shape('M-110 0 Q-136 -42 -181 -60 Q-166 -6 -180 56 Q-141 49 -110 0Z',skin(-56,55))
      shape('M12 -44 Q-43 -19 -141 0 Q-38 33 20 44Z',skin(-31,38))
      if(fish)shape('M33 -39 Q23 -82 -35 -105 L-21 -39Z',skin(-105,-31))
    }else if(crest==='kite'){
      shape('M-12 -9 L-170 10 L-119 5 L-16 8Z',m.base)
      shape('M-147 6 l-19 -14 -32 17 31 12Z',m.accent)
    }else shape('M3 -14 L-68 15 L9 14Z',m.base)
    end()
    at(0,0,0,1,fly?.65:.83)
    torso()
    end()
    const x=(long?145:fly?91:88)+p.attack*13,y=(long?-99:fly?-43:0)+sin(wave+.7)*7-p.lift*12
    neck(x,y)
    at(x,y,-p.open*.14+p.hit*.24,long?.57:fish?1.18:fly?.76:1.07,long?.54:fish?.66:.81)
    if(fly){
      if(crest==='fan')shape('M-29 -39 Q-84 -139 39 -122 L66 -25Z',grad(-120,-50,m.ah,m.accent,m.ad))
      if(crest==='fork')shape('M-26 -30 L-58 -146 L-32 -103 L-116 -111 L-31 -88 L5 -30Z',m.accent)
      if(crest==='lance')shape('M-10 -22 L-131 -85 L19 -57Z',m.accent)
      const length=crest==='bat'?66:crest==='spear'?184:143
      at(13,0,p.open*.5)
      shape('M-9 -4 L'+length+' 8 Q20 45 -19 29Z',cream)
      end()
      shape('M-34 16 Q-61 -83 22 -61 L'+(length+13)+' 6 L14 2 Q-10 41 -34 16Z',skin(-65,19))
      shape('M34 -50 L'+(length+13)+' 6 L41 2Z',grad(-49,6,'#ffe294','#f6a32e'))
      eye(p.blink,p.attack,p.look)
    }else head(p.open,p.blink,p.attack+p.brace,p.look)
    end()
    fins(false)
    end()
  }
  function paint(ctx,id,p){
    c=ctx;m=models[id]
    const {type,quad,size}=m
    const {time,x,y,dir,run,phase,crouch,lift,tilt,swing,open,hit,blink,attack,spin,brace,roll=0}=p
    const wing=type==='bird',long=type==='long',low=type==='plate'||type==='armor'
    const cycle=time*(quad?3.3:4.1)/size+id*2.41+dir*.7
    const breath=sin(cycle), idle=(1-run)*(1-attack)*(1-brace)*(1-Math.min(hit,1))
    const yaw=cos(spin*PI)
    const jump=Math.max(0,-y)
    const baseY=-(quad?102:111)+breath*3+crouch*25-lift*15+cos(phase*2)*run*(quad?4:7)
    const shift=crouch*9+attack*16-hit*12+idle*4*sin(cycle*.52)
    const stride=run*(quad?27:33)
    const tailSwing=sin(cycle-1.15)+.42*run*sin(phase-.7)+tilt+.42*lift-.4*attack
    const tailBase=8*sin(cycle-.35)+run*5*sin(phase)
    const flap=.49+.13*sin(cycle)+.26*run*sin(phase)+Math.min(1,jump/60)*.34*sin(time*16)
    if(roll){
      // 空中翻滚：绕身体重心整体旋转
      const pivot=88
      c.save()
      c.translate(x,460+y-pivot*size)
      c.rotate(roll)
      c.scale(dir*size,size)
      c.translate(0,pivot)
    }else at(x,460+y,0,dir*size,size)
    c.lineJoin='round';c.lineCap='round'
    const profile=Math.abs(yaw)
    c.scale(yaw<0?-1:1,1)
    if(['fly','sea','fish','plio','plesio'].includes(type)){
      swimmer(p)
      end()
      return
    }
    const limb=(front,far)=>{
      const ax=(front?55:quad?-49:-27)*profile
      const side=(far?1:-1)
      const cycle=phase+(far?PI:0)+(front?PI:0)
      const spread=(quad?15:31)*side*profile+47*(1-profile)*side
      // The planted foot travels backwards at a constant rate. Ease the toe forward in the air.
      const step=((cycle/(2*PI))%1+1)%1
      const offset=stride*(step<.5?-cos(2*PI*step):3-4*step)
      const raised=run*Math.max(0,sin(cycle))*(quad?24:35)+Math.min(1,jump/45)*(far?15:30)
      const high=front?Math.max(0,-tilt*110):0
      leg(ax+shift,baseY+14+ax*tilt,ax+spread+offset, -raised-high+(far?-7:0),front,far,quad,raised*.006)
    }
    limb(false,true)
    if(quad)limb(true,true)
    at(shift,baseY,tilt)
    if(!quad&&profile>.66)arm(true,-swing*.86-.32*sin(phase)*run+.09*breath,flap)
    if(profile>.67) {
      at(0,0,0,profile,1)
      tail(tailSwing,spin,tailBase)
      end()
    }
    at(0,0,0,.38+.62*profile,1)
    back()
    end()
    at(0,0,0,.78+.22*profile,1)
    torso()
    end()
    const nx=((low?103:long?102:quad?94:79)+attack*14-hit*16+idle*4*sin(cycle-.55))*profile
    const ny=(low?-8:long?-143+(id>=45?(id%5-2)*10:0):quad?-19:wing||type==='graze'?-90:-68)+sin(cycle-.6)*(long?7:4)+crouch*15-lift*12-4*run*cos(phase*2-.35)
    if(profile>.37){
      neck(nx,ny)
      const scale=(low?.63:long?.61:type==='swift'||type==='graze'||wing||type==='duck'?.8:1)*(id<45?1:.91+(id%6)*.035)
      at(nx,ny,crouch*.19-open*.16+hit*.18+.045*sin(cycle-.85)-tilt*.28+(p.look||0)*.105,(type==='snout'?1.28:1)*scale*profile,(type==='snout'?.79:1)*scale)
      head(open,blink,attack+brace,p.look)
      end()
    }
    if(profile<=.67){
      // On the turn, the rump and tail pass in front of the shoulders.
      at(0,0,0,.24+profile*.71,1)
      tail(tailSwing,spin,tailBase)
      end()
    }
    end()
    if(quad)limb(true,false)
    limb(false,false)
    if(!quad&&profile>.66){
      at(shift,baseY,tilt)
      arm(false,-swing*1.31+.36*sin(phase)*run+.1*sin(cycle-.8)-.42*brace,flap)
      end()
    }
    end()
  }
  return {paint,models}
})()
