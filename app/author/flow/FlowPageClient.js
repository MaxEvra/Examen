"use client";

import { useCallback, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  BackgroundVariant,
  ReactFlowProvider,
  Panel,
  Position,
  useReactFlow,
  Handle,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Typography, Button, Space, Modal, Form, Input, Select, InputNumber, message, Card, List, Tooltip, Switch } from 'antd';
import { PlusOutlined, AlignLeftOutlined, SaveOutlined, FolderOpenOutlined, EditOutlined, DeleteOutlined, SwapOutlined, ArrowUpOutlined, ArrowDownOutlined, TrophyOutlined, ExclamationCircleFilled, MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import dagre from 'dagre';
import { useCurrentUser } from '@/store/useCurrentUser';

const { Title, Text } = Typography;

// Custom node component pour le départ
function StartNode({ data }) {
  return (
    <div style={{
      padding: '10px',
      borderRadius: 3,
      background: 'white',
      border: '1px solid #222',
      minWidth: 150,
      fontSize: 12,
      textAlign: 'center',
      position: 'relative'
    }}>
      <div>{data.label}</div>
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: '#000000ff',
          width: 6,
          height: 6,
          border: '1px solid white'
        }}
      />
    </div>
  );
}

// Custom node component pour les scènes
function SceneNode({ data, selected }) {
  const hasNoScene = !data.sceneId;
  const isEndNode = data.isEndNode || false;
  const isDisconnected = data.isDisconnected;

  return (
    <div style={{
      padding: '10px',
      borderRadius: 3,
      background: isDisconnected ? '#fee2e2' : 'white',
      border: isDisconnected ? '1px solid #ef4444' : '1px solid #222',
      minWidth: 150,
      fontSize: 12,
      textAlign: 'center',
      position: 'relative'
    }}>
      {/* Handle d'entrée */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: '#000000ff',
          width: 6,
          height: 6,
          border: '1px solid white'
        }}
      />

      {/* Contenu du node */}
      <div>{data.label}</div>

      {/* Handle de sortie - masqué visuellement pour les nodes de fin */}
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: '#000000ff',
          width: 6,
          height: 6,
          border: '1px solid white',
          display: isEndNode ? 'none' : 'block'
        }}
        isConnectable={!isEndNode}
      />

      {/* Indicateur si pas de scène définie */}
      {hasNoScene && (
        <Tooltip title="Aucune scène n'a été définie">
          <div style={{
            position: 'absolute',
            bottom: -20,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'help',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            zIndex: 10,
            color: 'white',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            !
          </div>
        </Tooltip>
      )}
    </div>
  );
}

// Custom node component pour les mini-jeux avec deux handles
function MinigameNode({ data, selected }) {
  const isDisconnected = data.isDisconnected;
  const hasNoMinigame = !data.minigameId;

  return (
    <div style={{ position: 'relative' }}>
      <div style={{
        padding: '10px',
        borderRadius: 3,
        background: isDisconnected ? '#fee2e2' : '#FFF5CF',
        border: isDisconnected ? '1px solid #ef4444' : '1px solid #F9B960',
        minWidth: 150,
        fontSize: 12,
        textAlign: 'center'
      }}>
        {/* Handle d'entrée (gauche) */}
        <Handle
          type="target"
          position={Position.Left}
          style={{
            background: '#000000ff',
            width: 6,
            height: 6,
            border: '1px solid white'
          }}
        />

        {/* Contenu du node */}
        <div>{data.label}</div>

        {/* Handle de sortie Succès (en haut à droite) */}
        <Handle
          type="source"
          position={Position.Right}
          id="success"
          style={{
            background: '#10b981',
            width: 6,
            height: 6,
            top: '30%',
            border: '1px solid white'
          }}
        />

        {/* Handle de sortie Échec (en bas à droite) */}
        <Handle
          type="source"
          position={Position.Right}
          id="failure"
          style={{
            background: '#ef4444',
            width: 6,
            height: 6,
            top: '70%',
            border: '1px solid white'
          }}
        />
      </div>

      {/* Indicateur si pas de mini-jeu défini */}
      {hasNoMinigame && (
        <Tooltip title="Aucun mini-jeu n'a été défini">
          <div style={{
            position: 'absolute',
            bottom: -20,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'help',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            zIndex: 10,
            color: 'white',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            !
          </div>
        </Tooltip>
      )}
    </div>
  );
}

// Définir les types de nodes personnalisés
const nodeTypes = {
  start: StartNode,
  default: SceneNode,
  minigame: MinigameNode
};

// Fonction pour organiser les nœuds de gauche à droite
const getLayoutedElements = (nodes, edges, direction = 'LR') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, nodesep: 100, ranksep: 150 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 180, height: 80 });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - 90,
        y: nodeWithPosition.y - 40,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

const initialNodes = [
  {
    id: 'start',
    type: 'start',
    data: {
      label: 'Départ',
      sceneId: null,
      choices: []
    },
    position: { x: 50, y: 200 },
    deletable: false,
    style: { border: 'none', background: 'transparent', padding: 0 }
  },
];

const initialEdges = [];

function FlowEditor() {
  const { user } = useCurrentUser();
  const searchParams = useSearchParams();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChangeDefault] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [bookSelectModalOpen, setBookSelectModalOpen] = useState(false);
  const [saveWarningModalOpen, setSaveWarningModalOpen] = useState(false);
  const [disconnectedNodesForSave, setDisconnectedNodesForSave] = useState([]);
  const [bookId, setBookId] = useState(null);
  const [currentBookTitle, setCurrentBookTitle] = useState('');
  const [books, setBooks] = useState([]);
  const [scenes, setScenes] = useState([]);
  const [minigames, setMinigames] = useState([]);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const { fitView } = useReactFlow();

  const [form] = Form.useForm();

  // Détecter les nodes sans connexions et mettre à jour isDisconnected
  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => {
        // Le node "start" est toujours valide (il peut n'avoir que des sorties)
        if (node.id === 'start') {
          return {
            ...node,
            data: { ...node.data, isDisconnected: false },
            style: { border: 'none', background: 'transparent', padding: 0 }
          };
        }

        // Vérifier si le node a des connexions entrantes
        const hasIncoming = edges.some(edge => edge.target === node.id);
        // Vérifier si le node a des connexions sortantes
        const hasOutgoing = edges.some(edge => edge.source === node.id);

        // Un node de fin n'a pas besoin de sortie
        const isEndNode = node.data.isEndNode || false;

        // Le node est déconnecté s'il n'a pas d'entrée OU (pas de sortie ET n'est pas un node de fin)
        const isDisconnected = !hasIncoming || (!hasOutgoing && !isEndNode);

        if (isDisconnected) {
          console.log('🔴 Node déconnecté détecté:', node.id, node.data.label, {
            hasIncoming,
            hasOutgoing
          });
        }

        // Mettre à jour la propriété isDisconnected et s'assurer que le style reset est appliqué
        // Les styles visuels sont maintenant gérés directement dans les composants
        return {
          ...node,
          data: { ...node.data, isDisconnected },
          style: { border: 'none', background: 'transparent', padding: 0 }
        };
      })
    );
  }, [edges, setNodes]);

  // Charger les livres de l'auteur et gérer le bookId de l'URL
  useEffect(() => {
    async function init() {
      await fetchBooks();
      await fetchMinigames(); // Charger les mini-jeux globaux

      // Vérifier si un bookId est dans l'URL
      const urlBookId = searchParams.get('bookId');
      if (urlBookId) {
        const id = parseInt(urlBookId);
        setBookId(id);
        loadWorkflow(id);
      } else {
        // Afficher le modal de sélection si pas de bookId
        setBookSelectModalOpen(true);
      }
    }
    if (user) {
      init();
    }
  }, [user]);

  async function fetchBooks() {
    try {
      if (user?.role === 'editor') {
        const collectionsRes = await fetch('/api/collections');
        if (!collectionsRes.ok) {
          throw new Error('Erreur chargement collections');
        }
        const collections = await collectionsRes.json();
        const uniqueBookIds = [...new Set(collections.map((c) => c.id_book).filter(Boolean))];
        const booksResponses = await Promise.all(
          uniqueBookIds.map((bookId) => fetch(`/api/books/${bookId}`))
        );
        const booksData = await Promise.all(
          booksResponses
            .filter((res) => res.ok)
            .map((res) => res.json())
        );
        setBooks(booksData);
      } else {
        const res = await fetch('/api/authors/me/books');
        if (res.ok) {
          const data = await res.json();
          setBooks(data);
        }
      }
    } catch (error) {
      console.error('Erreur chargement livres:', error);
    }
  }

  function handleBookSelect(selectedBookId) {
    setBookId(selectedBookId);
    setBookSelectModalOpen(false);
    loadWorkflow(selectedBookId);
  }

  async function fetchScenes(selectedBookId) {
    if (!selectedBookId) return;
    try {
      const res = await fetch(`/api/scenes?bookId=${selectedBookId}`);
      if (res.ok) {
        const data = await res.json();
        setScenes(data);
      }
    } catch (error) {
      console.error('Erreur chargement scènes:', error);
    }
  }

  async function fetchMinigames() {
    // Les mini-jeux sont globaux, pas besoin de bookId
    try {
      const res = await fetch('/api/minigames');
      if (res.ok) {
        const data = await res.json();
        setMinigames(data);
      }
    } catch (error) {
      console.error('Erreur chargement mini-jeux:', error);
    }
  }

  const onConnect = useCallback(
    (params) => {
      // Trouver le nœud source pour vérifier si c'est un mini-jeu
      const sourceNode = nodes.find(n => n.id === params.source);
      const targetNode = nodes.find(n => n.id === params.target);

      let choiceLabel;

      // Gestion spéciale pour les mini-jeux avec handles
      if (sourceNode?.data.nodeType === 'minigame' && params.sourceHandle) {
        // Vérifier qu'il n'y a pas déjà une connexion sur ce handle spécifique
        const existingEdgeOnHandle = edges.find(
          e => e.source === params.source && e.sourceHandle === params.sourceHandle
        );

        if (existingEdgeOnHandle) {
          const handleName = params.sourceHandle === 'success' ? 'Succès' : 'Échec';
          message.warning(`Une connexion existe déjà pour la sortie "${handleName}"`);
          return;
        }

        // Définir le label selon le handle
        choiceLabel = params.sourceHandle === 'success' ? 'Succès' : 'Échec';
      } else if (sourceNode?.data.nodeType === 'minigame') {
        // Fallback si pas de sourceHandle (ne devrait pas arriver avec le custom node)
        const existingEdges = edges.filter(e => e.source === params.source);
        if (existingEdges.length >= 2) {
          message.warning('Un mini-jeu ne peut avoir que 2 sorties (Succès/Échec)');
          return;
        }
        choiceLabel = existingEdges.length === 0 ? 'Succès' : 'Échec';
      } else {
        // Node normal - utiliser le nom de la scène/mini-jeu si disponible
        let targetLabel = targetNode?.data.label || 'nouveau nœud';

        // Si le nœud cible a déjà une scène ou un mini-jeu assigné, utiliser son nom
        if (targetNode?.data.nodeType === 'minigame' && targetNode?.data.minigameId) {
          const targetMinigame = minigames.find(m => m.id === targetNode.data.minigameId);
          targetLabel = targetMinigame ? targetMinigame.name : targetLabel;
        } else if (targetNode?.data.sceneId) {
          const targetScene = scenes.find(s => s.id === targetNode.data.sceneId);
          targetLabel = targetScene ? targetScene.title : targetLabel;
        }

        choiceLabel = `Choix vers ${targetLabel}`;
      }

      // Ajouter l'edge visuellement AVEC le label
      setEdges((eds) => addEdge({
        ...params,
        animated: true,
        label: choiceLabel
      }, eds));

      // Mettre à jour les choix du nœud source
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === params.source) {
            let updatedChoices;

            // Pour les mini-jeux : mettre à jour le choix existant au lieu d'en ajouter un nouveau
            if (node.data.nodeType === 'minigame') {
              updatedChoices = (node.data.choices || []).map(choice => {
                if (choice.label === choiceLabel) {
                  return { ...choice, nextNodeId: params.target };
                }
                return choice;
              });
            } else {
              // Pour les nodes normaux : ajouter un nouveau choix
              const newChoice = {
                label: choiceLabel,
                nextNodeId: params.target
              };
              updatedChoices = [...(node.data.choices || []), newChoice];
            }

            return {
              ...node,
              data: {
                ...node.data,
                choices: updatedChoices,
                // Si on ajoute une connexion sortante, ce n'est plus un nœud de fin
                isEndNode: false
              }
            };
          }
          return node;
        })
      );
    },
    [setEdges, nodes, setNodes, edges]
  );

  // Gérer les changements d'edges (notamment les suppressions)
  const onEdgesChange = useCallback((changes) => {
    // Appliquer les changements par défaut
    onEdgesChangeDefault(changes);

    // Détecter les edges supprimées
    const removedEdges = changes.filter(change => change.type === 'remove');

    if (removedEdges.length > 0) {
      setNodes((nds) =>
        nds.map((node) => {
          // Pour chaque edge supprimée, vérifier si ce node est la source
          const edgesFromThisNode = removedEdges.filter(change => {
            const edge = edges.find(e => e.id === change.id);
            return edge?.source === node.id;
          });

          if (edgesFromThisNode.length > 0) {
            let updatedChoices;

            if (node.data.nodeType === 'minigame') {
              // Pour les mini-jeux : garder les choix mais remettre nextNodeId à null
              updatedChoices = (node.data.choices || []).map(choice => {
                // Vérifier si ce choix correspond à une edge supprimée
                const matchingEdge = edgesFromThisNode.find(change => {
                  const edge = edges.find(e => e.id === change.id);
                  return edge?.target === choice.nextNodeId && edge?.label === choice.label;
                });

                if (matchingEdge) {
                  // Remettre nextNodeId à null mais garder le choix
                  return { ...choice, nextNodeId: null };
                }
                return choice;
              });
            } else {
              // Pour les nœuds normaux : supprimer le choix complètement
              updatedChoices = (node.data.choices || []).filter(choice => {
                // Vérifier si ce choix correspond à une edge supprimée
                const matchingEdge = edgesFromThisNode.find(change => {
                  const edge = edges.find(e => e.id === change.id);
                  return edge?.target === choice.nextNodeId && edge?.label === choice.label;
                });

                // Garder le choix seulement s'il ne correspond PAS à une edge supprimée
                return !matchingEdge;
              });
            }

            return {
              ...node,
              data: {
                ...node.data,
                choices: updatedChoices
              }
            };
          }

          return node;
        })
      );
    }
  }, [onEdgesChangeDefault, edges, setNodes]);

  const addNode = () => {
    const newNode = {
      id: `node-${Date.now()}`,
      data: {
        label: `Nouvelle scène`,
        sceneId: null,
        choices: []
      },
      position: {
        x: 250 + Math.random() * 100,
        y: 200 + Math.random() * 100
      },
      style: { border: 'none', background: 'transparent', padding: 0 }
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const addMinigameNode = () => {
    const newNode = {
      id: `minigame-${Date.now()}`,
      type: 'minigame',
      data: {
        label: 'Nouveau mini-jeu',
        sceneId: null,
        minigameId: null,
        nodeType: 'minigame',
        choices: [
          { label: 'Succès', nextNodeId: null },
          { label: 'Échec', nextNodeId: null }
        ]
      },
      position: {
        x: 250 + Math.random() * 100,
        y: 200 + Math.random() * 100
      },
      style: { border: 'none', background: 'transparent', padding: 0 }
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const onLayout = useCallback(() => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      nodes,
      edges
    );
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [nodes, edges, setNodes, setEdges]);

  const onNodesDelete = useCallback(
    (deleted) => {
      // Empêcher la suppression du nœud start
      const hasStart = deleted.some(node => node.id === 'start');
      if (hasStart) {
        message.error('Le nœud de départ ne peut pas être supprimé');
        return;
      }

      // IDs des nœuds supprimés
      const deletedIds = deleted.map(node => node.id);

      // Supprimer les edges connectés aux nœuds supprimés
      setEdges(
        deleted.reduce((acc, node) => {
          const incomers = edges.filter((edge) => edge.target === node.id);
          const outgoers = edges.filter((edge) => edge.source === node.id);
          const connectedEdges = incomers.concat(outgoers).map((edge) => edge.id);

          return acc.filter((edge) => !connectedEdges.includes(edge.id));
        }, edges)
      );

      // Nettoyer les choix qui pointent vers les nœuds supprimés
      setNodes((nds) =>
        nds.map((node) => {
          // Filtrer les choix pour retirer ceux qui pointent vers un nœud supprimé
          const cleanedChoices = (node.data.choices || []).filter(
            choice => !deletedIds.includes(choice.nextNodeId)
          );

          return {
            ...node,
            data: {
              ...node.data,
              choices: cleanedChoices
            }
          };
        })
      );
    },
    [edges, setEdges, setNodes]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setEditModalOpen(true);

    // Vérifier si le nœud a des connexions sortantes
    const hasOutgoingEdges = edges.some(edge => edge.source === node.id);

    form.setFieldsValue({
      sceneId: node.data.sceneId,
      minigameId: node.data.minigameId,
      choices: node.data.choices || [],
      isEndNode: node.data.isEndNode || false
    });
  }, [form, edges]);

  const handleDeleteNode = () => {
    if (!selectedNode || selectedNode.id === 'start') {
      message.error('Le nœud de départ ne peut pas être supprimé');
      return;
    }

    // Supprimer les edges connectés au nœud
    const incomers = edges.filter((edge) => edge.target === selectedNode.id);
    const outgoers = edges.filter((edge) => edge.source === selectedNode.id);
    const connectedEdges = incomers.concat(outgoers).map((edge) => edge.id);

    setEdges((eds) => eds.filter((edge) => !connectedEdges.includes(edge.id)));

    // Nettoyer les choix dans les autres nœuds qui pointent vers ce nœud
    setNodes((nds) =>
      nds
        .filter((node) => node.id !== selectedNode.id)
        .map((node) => {
          const cleanedChoices = (node.data.choices || []).filter(
            choice => choice.nextNodeId !== selectedNode.id
          );
          return {
            ...node,
            data: {
              ...node.data,
              choices: cleanedChoices
            }
          };
        })
    );

    setEditModalOpen(false);
    message.success('Nœud supprimé');
  };

  const handleEditNode = () => {
    const values = form.getFieldsValue();

    // Déterminer le label et les choix selon le type de nœud
    let nodeLabel;
    let finalChoices;
    let minigameId = null;
    let sceneId = null;
    let isEndNode = values.isEndNode || false;

    if (selectedNode.data.nodeType === 'minigame') {
      minigameId = values.minigameId;
      const selectedMinigame = minigames.find(m => m.id === minigameId);
      nodeLabel = selectedMinigame ? selectedMinigame.name : 'Mini-jeu';

      // Pour les mini-jeux, garder les choix existants (ils sont gérés par les connexions)
      finalChoices = selectedNode.data.choices || [
        { label: 'Succès', nextNodeId: null },
        { label: 'Échec', nextNodeId: null }
      ];
    } else {
      sceneId = values.sceneId;
      const selectedScene = scenes.find(s => s.id === sceneId);
      nodeLabel = selectedScene ? selectedScene.title : values.label;
      finalChoices = values.choices || [];
    }

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNode.id) {
          // Mettre à jour le nœud sélectionné
          return {
            ...node,
            data: {
              ...node.data,
              label: nodeLabel,
              sceneId: sceneId,
              minigameId: minigameId,
              choices: finalChoices,
              isEndNode: isEndNode
            },
          };
        } else {
          // Mettre à jour les choix dans les autres nœuds qui pointent vers ce nœud
          const updatedChoices = (node.data.choices || []).map(choice => {
            if (choice.nextNodeId === selectedNode.id) {
              // Ce choix pointe vers le nœud qu'on vient de modifier
              // Mettre à jour son label (sauf pour les mini-jeux qui ont des labels fixes)
              if (node.data.nodeType === 'minigame') {
                // Les mini-jeux gardent leurs labels "Succès"/"Échec"
                return choice;
              } else {
                // Mettre à jour le label avec le nouveau nom du nœud cible
                return {
                  ...choice,
                  label: `Choix vers ${nodeLabel}`
                };
              }
            }
            return choice;
          });

          // Retourner le nœud avec les choix mis à jour
          if (JSON.stringify(updatedChoices) !== JSON.stringify(node.data.choices)) {
            return {
              ...node,
              data: {
                ...node.data,
                choices: updatedChoices
              }
            };
          }
        }
        return node;
      })
    );

    // Mettre à jour les labels des edges qui pointent vers ce nœud
    setEdges((eds) =>
      eds.map((edge) => {
        if (edge.target === selectedNode.id) {
          // Cet edge pointe vers le nœud qu'on vient de modifier
          // Trouver le nœud source pour vérifier s'il est un mini-jeu
          const sourceNode = nodes.find(n => n.id === edge.source);

          if (sourceNode?.data.nodeType === 'minigame') {
            // Pour les mini-jeux, garder les labels "Succès"/"Échec"
            return edge;
          } else {
            // Mettre à jour le label de l'edge avec le nouveau nom du nœud
            return {
              ...edge,
              label: `Choix vers ${nodeLabel}`
            };
          }
        }
        return edge;
      })
    );

    // Créer les edges basés sur les choix
    const newEdges = [];
    finalChoices?.forEach((choice, index) => {
      if (choice.nextNodeId) {
        const edgeData = {
          id: `${selectedNode.id}-${choice.nextNodeId}-${index}`,
          source: selectedNode.id,
          target: choice.nextNodeId,
          label: choice.label,
          animated: true,
        };

        // Pour les mini-jeux, spécifier le handle source
        if (selectedNode.data.nodeType === 'minigame') {
          edgeData.sourceHandle = choice.label === 'Succès' ? 'success' : 'failure';
        }

        newEdges.push(edgeData);
      }
    });

    // Supprimer les anciennes edges de ce nœud et ajouter les nouvelles
    setEdges((eds) => {
      const filtered = eds.filter((e) => e.source !== selectedNode.id);
      return [...filtered, ...newEdges];
    });

    setEditModalOpen(false);
    message.success('Nœud mis à jour');
  };

  const saveWorkflow = async () => {
    if (!bookId) {
      message.error('Veuillez sélectionner un livre');
      return;
    }

    // Vérifier s'il y a des nodes avec problèmes
    const problematicNodes = nodes.filter(node => {
      if (node.id === 'start') return false;

      // Node déconnecté
      if (node.data.isDisconnected) return true;

      // Node sans scène/mini-jeu défini
      if (node.data.nodeType === 'minigame') {
        return !node.data.minigameId;
      } else {
        return !node.data.sceneId;
      }
    });

    console.log('🔍 Nodes avec problèmes trouvés:', problematicNodes.length, problematicNodes);

    // Si des nodes ont des problèmes, afficher un avertissement
    if (problematicNodes.length > 0) {
      setDisconnectedNodesForSave(problematicNodes);
      setSaveWarningModalOpen(true);
    } else {
      // Pas de problèmes, sauvegarder directement
      performSave();
    }
  };

  const handleConfirmSave = () => {
    setSaveWarningModalOpen(false);
    performSave();
  };

  const performSave = async () => {
    const storyFlow = {
      bookId: bookId,
      nodes: nodes.map(node => ({
        id: node.id,
        sceneId: node.data.sceneId,
        minigameId: node.data.minigameId,
        nodeType: node.data.nodeType || 'scene',
        label: node.data.label,
        choices: node.data.choices || [],
        position: node.position,
        isEndNode: node.data.isEndNode || false
      })),
      edges: edges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        sourceHandle: edge.sourceHandle
      }))
    };

    try {
      const res = await fetch(`/api/books/${bookId}/story-flow`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyFlow })
      });

      if (res.ok) {
        message.success('Story flow sauvegardé avec succès!');
        console.log('📝 Story flow sauvegardé:', JSON.stringify(storyFlow, null, 2));
      } else {
        const error = await res.json();
        message.error(error.error || 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      message.error('Erreur réseau lors de la sauvegarde');
    }
  };

  const loadWorkflow = async (selectedBookId) => {
    if (!selectedBookId) return;

    try {
      // Charger les infos du livre
      const bookRes = await fetch(`/api/books/${selectedBookId}`);
      if (bookRes.ok) {
        const bookData = await bookRes.json();
        setCurrentBookTitle(bookData.title);
      }

      // Charger les scènes d'abord pour avoir les titres
      const scenesRes = await fetch(`/api/scenes?bookId=${selectedBookId}`);
      let loadedScenes = [];
      if (scenesRes.ok) {
        loadedScenes = await scenesRes.json();
        setScenes(loadedScenes);
      }

      // Charger les mini-jeux globaux
      const minigamesRes = await fetch('/api/minigames');
      let loadedMinigames = [];
      if (minigamesRes.ok) {
        loadedMinigames = await minigamesRes.json();
        setMinigames(loadedMinigames);
      }

      const res = await fetch(`/api/books/${selectedBookId}/story-flow`);
      if (!res.ok) {
        message.error('Erreur lors du chargement');
        return;
      }

      const { storyFlow } = await res.json();

      if (!storyFlow || !storyFlow.nodes) {
        // Pas de story flow sauvegardé, garder le nœud start par défaut
        message.info('Aucun story flow sauvegardé pour ce livre');
        return;
      }

      const loadedNodes = storyFlow.nodes.map(node => {
        // Déterminer le type et le label du nœud
        let nodeType;
        let nodeLabel = 'Départ';

        if (node.id === 'start') {
          nodeType = 'start';
        } else if (node.nodeType === 'minigame') {
          nodeType = 'minigame';
          const minigame = loadedMinigames.find(m => m.id === node.minigameId);
          nodeLabel = minigame ? minigame.name : (node.label || 'Mini-jeu');
        } else {
          nodeType = 'default';
          const scene = loadedScenes.find(s => s.id === node.sceneId);
          nodeLabel = scene ? scene.title : `Scène ${node.sceneId || '?'}`;
        }

        return {
          id: node.id,
          type: nodeType,
          data: {
            label: nodeLabel,
            sceneId: node.sceneId,
            minigameId: node.minigameId,
            nodeType: node.nodeType || 'scene',
            choices: node.choices,
            isEndNode: node.isEndNode || false
          },
          position: node.position,
          deletable: node.id === 'start' ? false : true,
          style: { border: 'none', background: 'transparent', padding: 0 }
        };
      });

      const loadedEdges = storyFlow.edges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        sourceHandle: edge.sourceHandle,
        animated: true
      }));

      setNodes(loadedNodes);
      setEdges(loadedEdges);
      message.success('Story flow chargé avec succès');

      // Fit view après le chargement pour centrer et ajuster le zoom
      setTimeout(() => {
        fitView({ padding: 0.2, duration: 300 });
      }, 50);
    } catch (error) {
      console.error('Erreur chargement:', error);
      message.error('Erreur réseau lors du chargement');
    }
  };

  const availableNodes = nodes.filter(n => n.id !== selectedNode?.id);

  // Surveiller les changements dans les choix du formulaire
  const formChoices = Form.useWatch('choices', form) || [];
  const formIsEndNode = Form.useWatch('isEndNode', form) || false;

  return (
    <div style={{ width: '100%', height: '100%', background: 'white' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodesDelete={onNodesDelete}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        deleteKeyCode="Delete"
        defaultEdgeOptions={{ animated: true }}
      >
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            if (node.type === 'minigame') {
              return node.data.isDisconnected ? '#fee2e2' : '#FFF5CF';
            }
            if (node.type === 'start') {
              return 'white';
            }
            return node.data.isDisconnected ? '#fee2e2' : 'white';
          }}
          nodeStrokeColor={(node) => {
            if (node.type === 'minigame') {
              return node.data.isDisconnected ? '#ef4444' : '#F9B960';
            }
            return node.data.isDisconnected ? '#ef4444' : '#222';
          }}
          nodeStrokeWidth={1}
        />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />

        {isPanelOpen ? (
          <Panel position="top-left" style={{
            background: 'white',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            minWidth: '280px',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Title level={4} style={{ margin: 0 }}>
                  Éditeur de flux narratif
                </Title>
                <Button
                  type="text"
                  icon={<MenuFoldOutlined />}
                  onClick={() => setIsPanelOpen(false)}
                  size="small"
                />
              </div>

            <div>
              <Text strong>Livre:</Text>
              <div style={{
                marginTop: 8,
                padding: '8px 12px',
                background: '#f5f5f5',
                borderRadius: 6,
                border: '1px solid #d9d9d9'
              }}>
                <Text>{currentBookTitle || 'Aucun livre sélectionné'}</Text>
              </div>
              <Button
                icon={<SwapOutlined />}
                onClick={() => setBookSelectModalOpen(true)}
                block
                style={{ marginTop: 8 }}
              >
                Changer de livre
              </Button>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={addNode}
              block
              disabled={!bookId}
            >
              Ajouter une scène
            </Button>

            <Button
              type="default"
              icon={<TrophyOutlined />}
              onClick={addMinigameNode}
              block
              disabled={!bookId}
              style={{ borderColor: '#f59e0b', color: '#f59e0b' }}
            >
              Ajouter un mini-jeu
            </Button>

            <Button
              icon={<AlignLeftOutlined />}
              onClick={onLayout}
              block
            >
              Réorganiser
            </Button>

            <Button
              icon={<SaveOutlined />}
              onClick={saveWorkflow}
              block
              type="primary"
              disabled={!bookId}
            >
              Sauvegarder le workflow
            </Button>

            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: 4 }}>
                • <strong>Cliquez sur une scène</strong> pour l'éditer
              </Text>
              <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: 4 }}>
                • <strong>Glissez</strong> depuis un point pour créer un lien
              </Text>
              <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>
                • <strong>Delete</strong> pour supprimer (sauf "Départ")
              </Text>
            </div>
          </Space>
        </Panel>
        ) : (
          <Panel position="top-left" style={{
            background: 'white',
            padding: '8px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <Button
              type="text"
              icon={<MenuUnfoldOutlined />}
              onClick={() => setIsPanelOpen(true)}
              size="large"
            />
          </Panel>
        )}
      </ReactFlow>

      <Modal
        title={
          selectedNode?.id === 'start'
            ? 'Nœud de départ (non modifiable)'
            : selectedNode?.data.nodeType === 'minigame'
              ? 'Éditer le mini-jeu'
              : 'Éditer le nœud'
        }
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={handleEditNode}
        width={700}
        okText="Sauvegarder"
        cancelText="Annuler"
        footer={[
          <div key="footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              {selectedNode?.id !== 'start' && (
                <Button
                  key="delete"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleDeleteNode}
                >
                  Supprimer
                </Button>
              )}
            </div>
            <div>
              <Button key="cancel" onClick={() => setEditModalOpen(false)}>
                Annuler
              </Button>
              <Button key="submit" type="primary" onClick={handleEditNode} style={{ marginLeft: 8 }}>
                Sauvegarder
              </Button>
            </div>
          </div>
        ]}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          {selectedNode?.data.nodeType === 'minigame' && (
            <Form.Item name="minigameId" label="Mini-jeu" rules={[{ required: true, message: 'Veuillez sélectionner un mini-jeu' }]}>
              <Select placeholder="Sélectionner un mini-jeu">
                {minigames.map(minigame => (
                  <Select.Option key={minigame.id} value={minigame.id}>
                    {minigame.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          {selectedNode?.data.nodeType !== 'minigame' && (
            <Form.Item name="sceneId" label="Scène à afficher" rules={[{ required: true, message: 'Veuillez sélectionner une scène' }]}>
              <Select
                style={{ width: '100%' }}
                placeholder="Sélectionner une scène"
                showSearch
                optionFilterProp="children"
              >
                {scenes.map(scene => (
                  <Select.Option key={scene.id} value={scene.id}>
                    {scene.title} (ID: {scene.id})
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          {(() => {
            // Vérifier si le nœud a des choix définis dans le formulaire
            const hasChoicesInForm = formChoices && formChoices.length > 0 && formChoices.some(choice => choice?.nextNodeId);

            // Afficher le switch seulement si le nœud n'a pas de choix de sortie
            return selectedNode?.id !== 'start' &&
                   selectedNode?.data.nodeType !== 'minigame' &&
                   !hasChoicesInForm && (
              <Form.Item
                name="isEndNode"
                label="Nœud de fin"
                valuePropName="checked"
                tooltip="Un nœud de fin ne nécessite pas de choix de sortie. Il représente une conclusion possible de l'histoire."
              >
                <Switch
                  checkedChildren="Oui"
                  unCheckedChildren="Non"
                />
              </Form.Item>
            );
          })()}

          {!formIsEndNode && (
            <Form.Item label="Choix disponibles">
              <Form.List name="choices">
                {(fields, { add, remove, move }) => (
                  <>
                    {fields.map(({ key, name, ...restField }, index) => (
                    <Card key={key} size="small" style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                        {/* Boutons de réorganisation (masqués pour mini-jeux) */}
                        {selectedNode?.data.nodeType !== 'minigame' && (
                          <Space direction="vertical" size={0}>
                            <Button
                              type="text"
                              size="small"
                              icon={<ArrowUpOutlined />}
                              onClick={() => move(index, index - 1)}
                              disabled={index === 0}
                              title="Monter"
                            />
                            <Button
                              type="text"
                              size="small"
                              icon={<ArrowDownOutlined />}
                              onClick={() => move(index, index + 1)}
                              disabled={index === fields.length - 1}
                              title="Descendre"
                            />
                          </Space>
                        )}

                        <div style={{ flex: 1 }}>
                          <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                            <Text type="secondary" style={{ minWidth: 60 }}>
                              Choix {index + 1}
                            </Text>
                            <Form.Item
                              {...restField}
                              name={[name, 'label']}
                              rules={[{ required: true, message: 'Label requis' }]}
                              style={{ flex: 1, marginBottom: 0 }}
                            >
                              <Input
                                placeholder="Ex: Ouvrir la porte de gauche"
                                disabled={selectedNode?.data.nodeType === 'minigame'}
                              />
                            </Form.Item>
                            {selectedNode?.data.nodeType !== 'minigame' && (
                              <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                              />
                            )}
                          </Space>
                          <Form.Item
                            {...restField}
                            name={[name, 'nextNodeId']}
                            label="Nœud suivant"
                            rules={[{ required: true, message: 'Nœud suivant requis' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Select placeholder="Sélectionner le nœud suivant">
                              {availableNodes.map(node => (
                                <Select.Option key={node.id} value={node.id}>
                                  {node.data.label} ({node.id})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </div>
                      </div>
                    </Card>
                  ))}
                    {fields.length === 0 && (
                      <Text type="secondary" style={{ fontSize: 12, display: 'block', fontStyle: 'italic' }}>
                        Aucun choix défini. Créez des liaisons en glissant depuis le point de connexion.
                      </Text>
                    )}
                  </>
                )}
              </Form.List>
            </Form.Item>
          )}
        </Form>
      </Modal>

      {/* Modal de sélection de livre */}
      <Modal
        title="Sélectionner un livre"
        open={bookSelectModalOpen}
        onCancel={() => {
          // Empêcher la fermeture si aucun livre n'est sélectionné
          if (!bookId) {
            message.warning('Veuillez sélectionner un livre pour continuer');
            return;
          }
          setBookSelectModalOpen(false);
        }}
        footer={null}
        width={500}
        closable={!!bookId}
        maskClosable={!!bookId}
      >
        <div style={{ marginTop: 16 }}>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            Choisissez le livre dont vous souhaitez éditer le flux narratif
          </Text>
          <Space direction="vertical" style={{ width: '100%' }} size="small">
            {books.map(book => (
              <Card
                key={book.id}
                hoverable
                onClick={() => handleBookSelect(book.id)}
                style={{
                  cursor: 'pointer',
                  borderColor: bookId === book.id ? '#1890ff' : undefined,
                }}
              >
                <Space>
                  <div>
                    <Text strong>{book.title}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {book.genre}
                    </Text>
                  </div>
                </Space>
              </Card>
            ))}
          </Space>
          {books.length === 0 && (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <Text type="secondary">Aucun livre disponible</Text>
            </div>
          )}
        </div>
      </Modal>

      {/* Modal d'avertissement pour nodes problématiques */}
      <Modal
        title="⚠️ Attention : Problèmes détectés"
        open={saveWarningModalOpen}
        onOk={handleConfirmSave}
        onCancel={() => setSaveWarningModalOpen(false)}
        okText="Oui, sauvegarder quand même"
        cancelText="Annuler"
        okButtonProps={{ danger: true }}
        centered
      >
        <div style={{ marginTop: 16 }}>
          <Text>Les nœuds suivants ont des problèmes :</Text>
          <List
            style={{ marginTop: 12, marginBottom: 12 }}
            dataSource={disconnectedNodesForSave}
            renderItem={(node) => {
              const issues = [];

              // Vérifier les connexions
              const hasNoIncoming = !edges.some(e => e.target === node.id);
              const hasNoOutgoing = !edges.some(e => e.source === node.id);

              if (hasNoIncoming && hasNoOutgoing) {
                issues.push('aucune connexion');
              } else if (hasNoIncoming) {
                issues.push('pas d\'entrée');
              } else if (hasNoOutgoing && !node.data.isEndNode) {
                issues.push('pas de sortie');
              }

              // Vérifier scène/mini-jeu
              if (node.data.nodeType === 'minigame') {
                if (!node.data.minigameId) {
                  issues.push('mini-jeu non défini');
                }
              } else {
                if (!node.data.sceneId) {
                  issues.push('scène non définie');
                }
              }

              const issueText = issues.length > 0 ? `(${issues.join(', ')})` : '';

              return (
                <List.Item>
                  <Text strong>{node.data.label}</Text> <Text type="secondary">{issueText}</Text>
                </List.Item>
              );
            }}
          />
          <Text>Êtes-vous sûr de vouloir sauvegarder ?</Text>
        </div>
      </Modal>
    </div>
  );
}

export default function FlowPage() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}
